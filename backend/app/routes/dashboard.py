from fastapi import APIRouter, HTTPException, status
from backend.app.services.database_service import database_service
import pandas as pd
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

@router.get("/dashboard")
def get_dashboard_data():
    """
    Computes dashboard analytics KPIs and charts data.
    """
    try:
        df = database_service.get_expenses()
        
        if df.empty:
            return {
                "total_spending": 0.0,
                "average_expense": 0.0,
                "highest_expense": 0.0,
                "transaction_count": 0,
                "monthly_spending": [],
                "category_summary": [],
                "recent_transactions": [],
                "message": "No data found. Please upload a CSV file to populate the dashboard."
            }
            
        # Basic KPIs
        total_spending = float(df['amount'].sum())
        avg_expense = float(df['amount'].mean())
        highest_expense = float(df['amount'].max())
        transaction_count = len(df)
        
        # Monthly Spending Trend
        df_monthly = df.copy()
        df_monthly['month'] = df_monthly['date'].dt.strftime('%Y-%m')
        monthly_grouped = df_monthly.groupby('month')['amount'].sum().reset_index()
        monthly_grouped = monthly_grouped.sort_values(by='month')
        monthly_spending = [
            {"month": row['month'], "amount": round(float(row['amount']), 2)} 
            for _, row in monthly_grouped.iterrows()
        ]
        
        # Category Breakdown
        category_grouped = df.groupby('category')['amount'].sum().reset_index()
        category_grouped = category_grouped.sort_values(by='amount', ascending=False)
        
        category_summary = []
        for _, row in category_grouped.iterrows():
            amt = float(row['amount'])
            pct = (amt / total_spending * 100) if total_spending > 0 else 0
            category_summary.append({
                "category": row['category'],
                "amount": round(amt, 2),
                "percentage": round(pct, 2)
            })
            
        # Recent Transactions (Sorted by Date descending, limit 15)
        recent_df = df.sort_values(by='date', ascending=False).head(15)
        recent_transactions = []
        for _, row in recent_df.iterrows():
            recent_transactions.append({
                "date": row['date'].strftime('%Y-%m-%d'),
                "category": row['category'],
                "amount": round(float(row['amount']), 2),
                "description": row['description']
            })
            
        return {
            "total_spending": round(total_spending, 2),
            "average_expense": round(avg_expense, 2),
            "highest_expense": round(highest_expense, 2),
            "transaction_count": transaction_count,
            "monthly_spending": monthly_spending,
            "category_summary": category_summary,
            "recent_transactions": recent_transactions
        }
        
    except Exception as e:
        logger.error(f"Error compiling dashboard details: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Error compiling dashboard details: {str(e)}"
        )

@router.delete("/dashboard/clear")
def clear_dashboard_data():
    """
    Clears all expense data from both local SQLite and BigQuery databases.
    """
    success = database_service.clear_expenses()
    if not success:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to wipe data from databases."
        )
    return {"message": "Data successfully cleared from all tables."}
