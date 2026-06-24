import numpy as np
import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.ensemble import IsolationForest
import logging
from datetime import datetime, timedelta

logger = logging.getLogger(__name__)

class MlService:
    @staticmethod
    def forecast_spending(df: pd.DataFrame) -> dict:
        """
        Groups data by month and applies a Linear Regression model to predict next month's spending.
        """
        if df.empty:
            return {
                "historical": [],
                "predicted_next_month": 0.0,
                "confidence": "low",
                "trend": "neutral",
                "message": "No data available to generate forecast."
            }

        # Group by Year-Month
        df_copy = df.copy()
        df_copy['year_month'] = df_copy['date'].dt.to_period('M')
        monthly = df_copy.groupby('year_month')['amount'].sum().reset_index()
        monthly = monthly.sort_values(by='year_month')
        
        historical = []
        for _, row in monthly.iterrows():
            historical.append({
                "month": str(row['year_month']),
                "amount": round(float(row['amount']), 2)
            })

        # Check if we have enough points for Linear Regression
        if len(monthly) < 2:
            # Simple fallback estimation
            current_spend = float(monthly['amount'].iloc[0]) if len(monthly) == 1 else 0.0
            predicted = current_spend * 1.05  # Assume a default 5% increase for demo
            
            return {
                "historical": historical,
                "predicted_next_month": round(predicted, 2),
                "confidence": "low (insufficient historical months)",
                "trend": "upward (default)",
                "message": "Insufficient historical data for accurate linear regression. A default trend was applied."
            }

        # Run linear regression
        # X is month indexes [0, 1, 2...]
        X = np.arange(len(monthly)).reshape(-1, 1)
        y = monthly['amount'].values

        model = LinearRegression()
        model.fit(X, y)

        # Predict next month (next index)
        next_month_index = np.array([[len(monthly)]])
        predicted_amount = float(model.predict(next_month_index)[0])
        
        # Ensure forecast is not negative
        predicted_amount = max(0.0, predicted_amount)

        # Determine trend
        slope = float(model.coef_[0])
        if slope > 10:
            trend = "upward"
        elif slope < -10:
            trend = "downward"
        else:
            trend = "stable"

        # Calculate model accuracy metric (R^2 score)
        r2 = model.score(X, y)
        confidence = "high" if r2 > 0.8 else "medium" if r2 > 0.4 else "low"

        return {
            "historical": historical,
            "predicted_next_month": round(predicted_amount, 2),
            "confidence": f"{confidence} (R² = {round(r2, 2)})",
            "trend": trend,
            "slope": round(slope, 2),
            "message": f"Based on linear regression, spending is trending {trend} at a rate of ${round(abs(slope), 2)} per month."
        }

    @staticmethod
    def detect_anomalies(df: pd.DataFrame) -> list:
        """
        Uses scikit-learn's Isolation Forest algorithm to detect outliers/anomalous transactions.
        """
        if df.empty or len(df) < 5:
            # Not enough data to train Isolation Forest
            logger.info("Not enough data to run Isolation Forest. Returning empty anomaly list.")
            return []

        df_copy = df.copy()
        
        # Prepare features for anomaly detection
        # We use Amount and numerical representation of Category and Day of Week
        df_copy['category_code'] = df_copy['category'].astype('category').cat.codes
        df_copy['day_of_week'] = df_copy['date'].dt.dayofweek
        
        features = df_copy[['amount', 'category_code', 'day_of_week']].values
        
        # Isolation Forest: set contamination to roughly 5% anomalies
        # If dataset size is tiny, auto-adjust contamination to flag at least one outlier
        contamination = min(0.15, max(0.05, 1.0 / len(df_copy)))
        model = IsolationForest(contamination=contamination, random_state=42)
        
        try:
            # Fit and predict (-1 is anomaly, 1 is normal)
            preds = model.fit_predict(features)
            scores = model.decision_function(features) # Outlier score
            
            df_copy['is_anomaly'] = preds
            df_copy['anomaly_score'] = scores
            
            anomalies_df = df_copy[df_copy['is_anomaly'] == -1]
            
            # Sort anomalies by how outlying they are (lower decision function score means more anomalous)
            anomalies_df = anomalies_df.sort_values(by='anomaly_score')
            
            results = []
            for _, row in anomalies_df.iterrows():
                results.append({
                    "date": row['date'].strftime('%Y-%m-%d'),
                    "category": str(row['category']),
                    "amount": round(float(row['amount']), 2),
                    "description": str(row['description']),
                    "severity": "High" if row['anomaly_score'] < -0.15 else "Medium",
                    "reason": f"Amount ${row['amount']} is unusually high for category '{row['category']}'."
                })
            
            return results
        except Exception as e:
            logger.error(f"Error in anomaly detection model: {e}")
            return []

    @staticmethod
    def calculate_savings_score(df: pd.DataFrame) -> dict:
        """
        Calculates a financial health/savings score (0 to 100) based on spend trends.
        """
        if df.empty:
            return {"score": 50, "rating": "N/A", "details": "No transactions logged yet."}

        # Group by month and see if spending is decreasing or stable
        df_copy = df.copy()
        df_copy['year_month'] = df_copy['date'].dt.to_period('M')
        monthly_spend = df_copy.groupby('year_month')['amount'].sum().values
        
        score = 70  # Base score
        
        # Adjust based on month-over-month trend
        if len(monthly_spend) >= 2:
            last_month = monthly_spend[-1]
            prev_month = monthly_spend[-2]
            
            if prev_month > 0:
                change_pct = (last_month - prev_month) / prev_month
                if change_pct < 0:
                    # Spending decreased - positive!
                    score += min(20, int(abs(change_pct) * 100))
                else:
                    # Spending increased - negative!
                    score -= min(35, int(change_pct * 100))
        
        # Deduct if there's high concentration in discretionary categories (e.g. entertainment, dining)
        discretionary_keywords = ['entertainment', 'dining', 'restaurant', 'leisure', 'shopping', 'fun', 'gift']
        df_copy['is_discretionary'] = df_copy['category'].str.lower().apply(
            lambda x: any(k in x for k in discretionary_keywords)
        )
        total_spent = df_copy['amount'].sum()
        if total_spent > 0:
            disc_spent = df_copy[df_copy['is_discretionary']]['amount'].sum()
            disc_ratio = disc_spent / total_spent
            if disc_ratio > 0.4:
                score -= int((disc_ratio - 0.4) * 50)
                
        # Limit to 0-100
        score = max(0, min(100, score))
        
        if score >= 85:
            rating = "Excellent"
            details = "Great control over discretionary spending and a downward month-over-month expense trend."
        elif score >= 70:
            rating = "Good"
            details = "Healthy budget distribution. Minor opportunities to optimize discretionary spending."
        elif score >= 50:
            rating = "Fair"
            details = "Moderate discretionary spending. Consider reviewing recurring bills and monthly subscriptions."
        else:
            rating = "Need Attention"
            details = "High budget leakage in luxury categories or rapid month-over-month spending increase."
            
        return {
            "score": score,
            "rating": rating,
            "details": details
        }
