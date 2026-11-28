"""
Synthetic Dataset Generator for PredictIQ AI (THIRANX Data Science Task 2)
Generates:
1. Customer Purchase Classification (5,000 records)
2. Retail Sales Regression (5,000 records)
Includes realistic features, noise, controlled missing values, outliers, and duplicates.
"""

import os
import numpy as np
import pandas as pd

np.random.seed(42)

def generate_classification_dataset(n_samples=5000):
    customer_ids = [f"CUST_{10000 + i}" for i in range(n_samples)]
    
    # Age: Normal distribution between 18 and 75
    age = np.clip(np.random.normal(38, 14, n_samples).astype(int), 18, 75)
    
    # Income: Log-normal distribution scaled to $20,000 - $180,000
    income = np.clip(np.random.lognormal(mean=10.8, sigma=0.5, size=n_samples), 20000, 200000).round(2)
    
    # Customer segments
    segments = ['Bronze', 'Silver', 'Gold', 'Platinum']
    segment_weights = [0.45, 0.30, 0.18, 0.07]
    customer_segment = np.random.choice(segments, size=n_samples, p=segment_weights)
    
    # Website engagement
    website_visits = np.random.poisson(lam=8, size=n_samples)
    session_duration = np.clip(np.random.exponential(scale=180, size=n_samples) + website_visits * 12, 10, 1800).round(1)
    pages_viewed = np.clip(np.random.poisson(lam=website_visits * 0.8 + 2), 1, 45)
    
    # Purchasing history
    previous_purchases = np.random.poisson(lam=3.5, size=n_samples)
    avg_order_value = np.clip(np.random.normal(85 + previous_purchases * 5, 30, n_samples), 15, 500).round(2)
    days_since_last_purchase = np.random.randint(1, 365, size=n_samples)
    
    # Marketing & Device
    marketing_channels = ['Direct', 'Organic Search', 'Social Media', 'Email', 'Paid Search', 'Referral']
    marketing_channel = np.random.choice(marketing_channels, size=n_samples, p=[0.20, 0.25, 0.20, 0.15, 0.12, 0.08])
    
    device_types = ['Mobile', 'Desktop', 'Tablet']
    device_type = np.random.choice(device_types, size=n_samples, p=[0.55, 0.35, 0.10])
    
    discount_offered = np.random.choice([0, 5, 10, 15, 20, 25, 30], size=n_samples, p=[0.25, 0.15, 0.20, 0.15, 0.12, 0.08, 0.05])
    membership_status = np.random.choice(['None', 'Standard', 'Premium'], size=n_samples, p=[0.60, 0.28, 0.12])
    
    # Purchase probability formula using logistic sigmoid
    # Non-linear combinations, interactions, and noise
    seg_score = {'Bronze': -0.4, 'Silver': 0.1, 'Gold': 0.6, 'Platinum': 1.1}
    channel_score = {'Direct': 0.2, 'Organic Search': 0.1, 'Social Media': -0.1, 'Email': 0.5, 'Paid Search': 0.3, 'Referral': 0.4}
    member_score = {'None': -0.3, 'Standard': 0.3, 'Premium': 0.8}
    
    z = (
        -2.8
        + 0.025 * (age - 35)
        + 0.000015 * (income - 50000)
        + np.array([seg_score[s] for s in customer_segment])
        + 0.06 * website_visits
        + 0.001 * session_duration
        + 0.04 * pages_viewed
        + 0.15 * previous_purchases
        + 0.004 * avg_order_value
        - 0.004 * days_since_last_purchase
        + np.array([channel_score[c] for c in marketing_channel])
        + 0.035 * discount_offered
        + np.array([member_score[m] for m in membership_status])
        + np.random.normal(0, 0.85, size=n_samples) # Realistic noise
    )
    
    prob = 1 / (1 + np.exp(-z))
    purchase_status = (prob > 0.48).astype(int)
    
    df = pd.DataFrame({
        'customer_id': customer_ids,
        'age': age,
        'income': income,
        'customer_segment': customer_segment,
        'website_visits': website_visits,
        'session_duration': session_duration,
        'pages_viewed': pages_viewed,
        'previous_purchases': previous_purchases,
        'average_order_value': avg_order_value,
        'days_since_last_purchase': days_since_last_purchase,
        'marketing_channel': marketing_channel,
        'device_type': device_type,
        'discount_offered': discount_offered,
        'membership_status': membership_status,
        'purchase_status': purchase_status
    })
    
    # Introduce controlled data quality artifacts (approx 2-3% missing, occasional duplicates)
    # 1. Missing values in income, session_duration, and marketing_channel
    nan_mask_inc = np.random.rand(n_samples) < 0.025
    df.loc[nan_mask_inc, 'income'] = np.nan
    
    nan_mask_ses = np.random.rand(n_samples) < 0.02
    df.loc[nan_mask_ses, 'session_duration'] = np.nan
    
    nan_mask_mkt = np.random.rand(n_samples) < 0.015
    df.loc[nan_mask_mkt, 'marketing_channel'] = np.nan
    
    # 2. Add controlled duplicates (25 duplicate rows)
    dup_indices = np.random.choice(n_samples, size=25, replace=False)
    duplicates = df.iloc[dup_indices].copy()
    df = pd.concat([df, duplicates], ignore_index=True)
    
    return df


def generate_regression_dataset(n_samples=5000):
    observation_ids = [f"OBS_{20000 + i}" for i in range(n_samples)]
    
    # Dates spanning 2 years
    base_date = pd.Timestamp("2024-01-01")
    date_offsets = np.random.randint(0, 730, size=n_samples)
    dates = [base_date + pd.Timedelta(days=int(d)) for d in date_offsets]
    dates = sorted(dates)
    
    categories = ['Electronics', 'Home & Kitchen', 'Apparel', 'Books & Media', 'Health & Beauty', 'Sports & Outdoors']
    cat_weights = [0.25, 0.20, 0.20, 0.12, 0.13, 0.10]
    product_category = np.random.choice(categories, size=n_samples, p=cat_weights)
    
    # Product price varying by category
    base_prices = {
        'Electronics': (120, 800),
        'Home & Kitchen': (25, 250),
        'Apparel': (15, 120),
        'Books & Media': (8, 45),
        'Health & Beauty': (12, 90),
        'Sports & Outdoors': (20, 300)
    }
    
    product_price = []
    for cat in product_category:
        low, high = base_prices[cat]
        product_price.append(round(np.random.uniform(low, high), 2))
    product_price = np.array(product_price)
    
    discount_percentage = np.random.choice([0, 5, 10, 15, 20, 25, 30, 40, 50], size=n_samples, p=[0.25, 0.15, 0.15, 0.15, 0.12, 0.08, 0.05, 0.03, 0.02])
    advertising_spend = np.clip(np.random.exponential(scale=650, size=n_samples) + 100, 50, 4500).round(2)
    historical_sales = np.clip(np.random.normal(120, 45, size=n_samples), 10, 450).round(1)
    inventory_level = np.random.randint(50, 2000, size=n_samples)
    
    store_regions = ['North America', 'Western Europe', 'Asia Pacific', 'Latin America', 'Middle East']
    store_region = np.random.choice(store_regions, size=n_samples, p=[0.35, 0.28, 0.22, 0.09, 0.06])
    
    holiday_indicator = np.random.choice([0, 1], size=n_samples, p=[0.92, 0.08])
    weekend_indicator = [1 if d.weekday() >= 5 else 0 for d in dates]
    
    seasons = []
    for d in dates:
        m = d.month
        if m in [12, 1, 2]:
            seasons.append('Winter')
        elif m in [3, 4, 5]:
            seasons.append('Spring')
        elif m in [6, 7, 8]:
            seasons.append('Summer')
        else:
            seasons.append('Fall')
            
    # Competitor price generally correlated with product price +- 15%
    competitor_price = (product_price * np.random.uniform(0.85, 1.15, size=n_samples)).round(2)
    
    # Calculate realistic sales quantity using economics & demand elasticity
    cat_multiplier = {
        'Electronics': 0.65,
        'Home & Kitchen': 1.0,
        'Apparel': 1.35,
        'Books & Media': 1.8,
        'Health & Beauty': 1.25,
        'Sports & Outdoors': 0.85
    }
    season_boost = {'Winter': 1.2, 'Spring': 0.95, 'Summer': 1.1, 'Fall': 1.05}
    region_multiplier = {'North America': 1.15, 'Western Europe': 1.05, 'Asia Pacific': 1.10, 'Latin America': 0.85, 'Middle East': 0.80}
    
    sales_quantity = []
    for i in range(n_samples):
        cat = product_category[i]
        price = product_price[i]
        comp_price = competitor_price[i]
        disc = discount_percentage[i]
        ad = advertising_spend[i]
        hist = historical_sales[i]
        reg = store_region[i]
        hol = holiday_indicator[i]
        wknd = weekend_indicator[i]
        sea = seasons[i]
        
        # Base demand influenced by price elasticity and competitor comparison
        price_ratio = comp_price / max(price, 1)
        base = 45 * cat_multiplier[cat] * region_multiplier[reg] * season_boost[sea]
        
        # Incremental effects
        sales = (
            base
            + 0.45 * hist
            + 0.018 * ad
            + 1.2 * disc
            + 18.0 * (price_ratio - 1.0)
            + 22.0 * hol
            + 8.0 * wknd
            + np.random.normal(0, 14) # Random market fluctuations
        )
        sales_quantity.append(max(2, int(round(sales))))
        
    df = pd.DataFrame({
        'observation_id': observation_ids,
        'date': [d.strftime('%Y-%m-%d') for d in dates],
        'product_category': product_category,
        'product_price': product_price,
        'discount_percentage': discount_percentage,
        'advertising_spend': advertising_spend,
        'historical_sales': historical_sales,
        'inventory_level': inventory_level,
        'store_region': store_region,
        'holiday_indicator': holiday_indicator,
        'weekend_indicator': weekend_indicator,
        'season': seasons,
        'competitor_price': competitor_price,
        'sales_quantity': sales_quantity
    })
    
    # Add controlled missing values (approx 2%)
    nan_ad = np.random.rand(n_samples) < 0.02
    df.loc[nan_ad, 'advertising_spend'] = np.nan
    
    nan_hist = np.random.rand(n_samples) < 0.015
    df.loc[nan_hist, 'historical_sales'] = np.nan
    
    # 25 duplicate rows
    dup_indices = np.random.choice(n_samples, size=25, replace=False)
    duplicates = df.iloc[dup_indices].copy()
    df = pd.concat([df, duplicates], ignore_index=True)
    
    return df


if __name__ == '__main__':
    os.makedirs('data', exist_ok=True)
    
    print("Generating Customer Purchase Classification Dataset...")
    df_class = generate_classification_dataset(5000)
    class_path = os.path.join('data', 'customer_purchase_classification.csv')
    df_class.to_csv(class_path, index=False)
    print(f"Saved {len(df_class)} rows to {class_path}")
    print("Purchase status distribution:")
    print(df_class['purchase_status'].value_counts(normalize=True))
    
    print("\nGenerating Retail Sales Regression Dataset...")
    df_reg = generate_regression_dataset(5000)
    reg_path = os.path.join('data', 'retail_sales_regression.csv')
    df_reg.to_csv(reg_path, index=False)
    print(f"Saved {len(df_reg)} rows to {reg_path}")
    print("Sales quantity summary:")
    print(df_reg['sales_quantity'].describe())
