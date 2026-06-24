import os
import json
import logging
import pandas as pd
from typing import Dict, Any, List
from backend.app.config import settings

logger = logging.getLogger(__name__)

# Try to import and configure Gemini API client
try:
    import google.generativeai as genai
    GEMINI_CLIENT_AVAILABLE = True
except ImportError:
    GEMINI_CLIENT_AVAILABLE = False
    logger.warning("google-generativeai not installed. Gemini recommendations will run in mock fallback mode.")

class GeminiService:
    def __init__(self):
        self.api_key = settings.GEMINI_API_KEY
        self.enabled = settings.is_gemini_enabled and GEMINI_CLIENT_AVAILABLE
        
        if self.enabled:
            try:
                genai.configure(api_key=self.api_key)
                logger.info("Successfully configured Gemini API client.")
            except Exception as e:
                logger.error(f"Error configuring Gemini client: {e}. Disabling Gemini integration.")
                self.enabled = False

    def generate_financial_recommendations(self, df: pd.DataFrame, savings_info: dict, anomalies: List[dict]) -> Dict[str, Any]:
        """
        Sends summarized spending data to Gemini and returns structured recommendations.
        Falls back to rule-based generation if Gemini is disabled or fails.
        """
        # Prepare summaries to send or digest
        if df.empty:
            return self._get_mock_recommendations(None, savings_info, anomalies)

        total_spending = float(df['amount'].sum())
        avg_expense = float(df['amount'].mean())
        highest_expense = float(df['amount'].max())
        
        category_summary = df.groupby('category')['amount'].sum().reset_index()
        category_summary = category_summary.sort_values(by='amount', ascending=False)
        categories_str = ", ".join([f"{row['category']}: ${round(row['amount'], 2)}" for _, row in category_summary.iterrows()])

        # Build prompt
        prompt = f"""
You are a senior financial advisor and data intelligence bot.
Analyze this user's monthly expense report and provide a JSON response.

Here is the financial data:
- Total Spending: ${round(total_spending, 2)}
- Average Expense: ${round(avg_expense, 2)}
- Highest Single Expense: ${round(highest_expense, 2)}
- Category Breakdown: {categories_str}
- Financial Savings Score: {savings_info.get('score', 50)} ({savings_info.get('rating', 'Good')}) - Details: {savings_info.get('details', '')}
- Flagged Anomalies: {json.dumps(anomalies[:3])}

Your JSON response must contain exactly these keys:
1. "expense_summary": A professional 2-3 sentence overview of the user's spending habits.
2. "savings_tips": A list of 4 specific, actionable money-saving tips customized to their category breakdown.
3. "financial_health_score": An integer score (1-100) reflecting their financial status.
4. "risk_alerts": A list of 2-3 potential budget risks or alerts (e.g. high subscriptions, anomaly warning, or category inflation).

Return ONLY raw valid JSON. Do not include markdown wraps like ```json ... ```.
"""
        
        if self.enabled:
            try:
                # Use gemini-1.5-flash as it is fast and supports JSON response formats
                model = genai.GenerativeModel('gemini-1.5-flash')
                response = model.generate_content(
                    prompt,
                    generation_config={"response_mime_type": "application/json"}
                )
                
                content = response.text.strip()
                # If there's markdown wrap anyway, strip it
                if content.startswith("```"):
                    content = content.split("\n", 1)[1]
                    if content.endswith("```"):
                        content = content.rsplit("\n", 1)[0]
                
                result = json.loads(content)
                logger.info("Successfully fetched recommendations from Gemini API.")
                return result
            except Exception as e:
                logger.error(f"Gemini API execution failed: {e}. Falling back to rule-based advisory.")

        # Fallback to local rule-based recommendations
        return self._get_mock_recommendations(df, savings_info, anomalies)

    def _get_mock_recommendations(self, df: Optional[pd.DataFrame], savings_info: dict, anomalies: List[dict]) -> Dict[str, Any]:
        """
        Rule-based fallback recommendations generation.
        """
        if df is None or df.empty:
            return {
                "expense_summary": "Welcome! Please upload an expense CSV report to activate AI Expense Intelligence and get started.",
                "savings_tips": [
                    "Upload regular transaction logs to track where every dollar goes.",
                    "Define a monthly spending threshold to manage credit card usage.",
                    "Look for high-recurring service subscriptions that you no longer use.",
                    "Categorize transactions properly to help AI models detect leakages."
                ],
                "financial_health_score": 50,
                "risk_alerts": ["No transaction records found in the database. System is waiting for data."]
            }

        total_spending = float(df['amount'].sum())
        category_summary = df.groupby('category')['amount'].sum()
        top_category = category_summary.idxmax() if not category_summary.empty else "N/A"
        top_cat_amt = category_summary.max() if not category_summary.empty else 0.0
        
        # Customize tips based on top spending category
        tips = []
        alerts = []
        
        if top_category.lower() in ['food', 'dining', 'dining out', 'restaurants', 'groceries']:
            tips.append(f"Dining out represents a high share of your budget. Consider cooking at home more often to save up to 40% on meal expenses.")
            tips.append("Try setting a weekly food budget and tracking grocery receipts to eliminate impulse purchases.")
            alerts.append(f"High concentration in food and dining ({top_category}): ${round(top_cat_amt, 2)} spent.")
        elif top_category.lower() in ['travel', 'transport', 'uber', 'taxi', 'fuel']:
            tips.append("Optimize travel expenses by leveraging public transport, consolidating trips, or comparing rideshare apps.")
            tips.append("Consider purchasing monthly transit passes or using fuel rewards programs if driving daily.")
            alerts.append(f"Transit costs are elevated: ${round(top_cat_amt, 2)} in category {top_category}.")
        else:
            tips.append(f"Review transactions under category '{top_category}'. Since it is your highest category (${round(top_cat_amt, 2)}), setting a hard budget ceiling here is recommended.")
            tips.append("Before making purchases in major discretionary categories, wait 48 hours to prevent impulse buys.")
            alerts.append(f"Main budget consumer: '{top_category}' accounts for ${round(top_cat_amt, 2)}.")

        # General tips
        tips.extend([
            "Audit recurring subscriptions and memberships monthly. Cancel services not used in the last 30 days.",
            "Automate a fixed percentage of your income (e.g. 15-20%) into a separate savings or investment account on payday."
        ])
        
        # Trim tips to 4
        tips = tips[:4]

        # Anomaly Alerts
        if len(anomalies) > 0:
            alerts.append(f"Flagged Outlier Alert: Detected {len(anomalies)} transaction(s) with unusual spending behavior. Review them in the Anomalies tab.")
        
        if savings_info.get('score', 70) < 60:
            alerts.append("Your Financial Savings Score is low. Expense velocity is currently exceeding standard thresholds.")
        else:
            alerts.append("Monthly budget velocity is stable. Keep maintaining this pace.")

        # Build summary text
        summary = f"Your total spending is ${round(total_spending, 2)} with a savings score of {savings_info.get('score', 70)} ({savings_info.get('rating', 'Good')}). "
        summary += f"The highest outlay is in '{top_category}' totaling ${round(top_cat_amt, 2)}. "
        if len(anomalies) > 0:
            summary += f"We have flagged {len(anomalies)} anomalous expenses that warrant immediate verification."
        else:
            summary += "No significant anomalies were flagged in this period, indicating stable spending patterns."

        return {
            "expense_summary": summary,
            "savings_tips": tips,
            "financial_health_score": savings_info.get('score', 70),
            "risk_alerts": alerts[:3]
        }

gemini_service = GeminiService()
