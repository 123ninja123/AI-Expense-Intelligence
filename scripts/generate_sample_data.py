import os
import csv
import random
from datetime import datetime, timedelta

def generate_sample_csv(target_path: str):
    # Setup categories and normal bounds
    categories = {
        "Food": {"min": 10, "max": 80, "freq": 20},
        "Transport": {"min": 5, "max": 45, "freq": 15},
        "Utilities": {"min": 80, "max": 180, "freq": 3},
        "Rent": {"min": 1200, "max": 1200, "freq": 1},  # Fixed monthly expense
        "Entertainment": {"min": 20, "max": 150, "freq": 5},
        "Shopping": {"min": 15, "max": 300, "freq": 8},
        "Miscellaneous": {"min": 10, "max": 100, "freq": 4}
    }

    descriptions = {
        "Food": ["Whole Foods", "Trader Joe's", "Local Diner", "UberEats", "Starbucks", "Blue Bottle Coffee", "Supermarket Groceries"],
        "Transport": ["Uber Ride", "Lyft Ride", "Gas Station", "Metro Ticket", "Train Transit", "City Parking"],
        "Utilities": ["Electric Bill", "Water Utility", "Internet Fiber", "Mobile Phone Invoice"],
        "Rent": ["Monthly Rent payment"],
        "Entertainment": ["Netflix Subscription", "Spotify Premium", "Cinema Tickets", "Concert Entry", "Museum Pass", "Bowling"],
        "Shopping": ["Amazon Order", "Target Checkout", "Clothing Boutique", "Nike Store", "Apple Accessories", "Department Store"],
        "Miscellaneous": ["Pharmacy", "Dry Cleaning", "Post Office Mailing", "Hardware Store", "Gym Guest Pass"]
    }

    start_date = datetime.now() - timedelta(days=180) # 6 months of data
    records = []

    # Generate daily or weekly records based on frequencies
    current_date = start_date
    while current_date <= datetime.now():
        for category, config in categories.items():
            # Check how many transactions for this category we should generate this month
            # Rent is exactly once a month (on the 1st)
            if category == "Rent":
                if current_date.day == 1:
                    records.append({
                        "date": current_date.strftime("%Y-%m-%d"),
                        "category": category,
                        "amount": config["min"],
                        "description": random.choice(descriptions[category])
                    })
            else:
                # Random chance to generate a transaction based on freq weight
                # ~freq transactions per month, so freq/30 chance per day
                daily_chance = config["freq"] / 30.0
                if random.random() < daily_chance:
                    amt = round(random.uniform(config["min"], config["max"]), 2)
                    # Add a slight downward/upward general trend over time for ML forecasting demonstration
                    # E.g., make spending slightly cheaper in the first few months
                    months_ago = (datetime.now() - current_date).days / 30.0
                    trend_multiplier = 1.0 + (5 - months_ago) * 0.02  # ~2% inflation per month
                    amt = round(amt * trend_multiplier, 2)

                    records.append({
                        "date": current_date.strftime("%Y-%m-%d"),
                        "category": category,
                        "amount": amt,
                        "description": random.choice(descriptions[category])
                    })
                    
        current_date += timedelta(days=1)

    # Insert a few outliers/anomalies for the Isolation Forest model to detect
    # Outlier 1: Massive Miscellaneous buy
    records.append({
        "date": (datetime.now() - timedelta(days=45)).strftime("%Y-%m-%d"),
        "category": "Miscellaneous",
        "amount": 3499.99,
        "description": "Premium Macbook Pro Workstation Purchase"
    })

    # Outlier 2: Massive Food/Dining outlay
    records.append({
        "date": (datetime.now() - timedelta(days=12)).strftime("%Y-%m-%d"),
        "category": "Food",
        "amount": 950.00,
        "description": "Michelin Star Private Catering Service"
    })

    # Outlier 3: Massive Entertainment checkout
    records.append({
        "date": (datetime.now() - timedelta(days=110)).strftime("%Y-%m-%d"),
        "category": "Entertainment",
        "amount": 1500.00,
        "description": "VIP Front Row Concert Box Seats"
    })

    # Shuffle records to simulate real statements
    random.shuffle(records)

    # Write to target CSV
    os.makedirs(os.path.dirname(target_path), exist_ok=True)
    with open(target_path, "w", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=["date", "category", "amount", "description"])
        writer.writeheader()
        for r in records:
            writer.writerow(r)

    print(f"Generated {len(records)} transactions in: {target_path}")

if __name__ == "__main__":
    target = os.path.join(os.path.dirname(os.path.dirname(__file__)), "sample_data", "sample_expenses.csv")
    generate_sample_csv(target)
