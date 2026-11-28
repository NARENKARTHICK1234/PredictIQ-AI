# PredictIQ AI — Synthetic Datasets Documentation

## Overview
These datasets were generated reproducibly using `scripts/generate_datasets.py` specifically for **THIRANX Data Science Internship Task 02: Predictive Modeling Using Machine Learning**. Both datasets are labeled as **SYNTHETIC DATA** and do not contain real personal identifiable information (PII).

---

## Dataset 1: Customer Purchase Classification
- **File:** `data/customer_purchase_classification.csv`
- **Total Records:** 5,025 (including 25 controlled duplicate records)
- **Task Type:** Supervised Binary Classification
- **Target Variable:** `purchase_status` (0: No Purchase, 1: Purchase)
- **Class Balance:** Class 0: ~68.1%, Class 1: ~31.9% (Realistic imbalanced class distribution)

### Feature Descriptions:
| Column | Type | Description |
|---|---|---|
| `customer_id` | Identifier | Unique customer identifier (`CUST_XXXXX`). Should be excluded from training. |
| `age` | Numerical (Integer) | Customer age in years (18–75). |
| `income` | Numerical (Float) | Estimated annual income ($20,000–$200,000). Contains ~2.5% missing values for preprocessing. |
| `customer_segment` | Categorical | Loyalty segment (`Bronze`, `Silver`, `Gold`, `Platinum`). |
| `website_visits` | Numerical (Integer) | Number of visits to the platform in the last 30 days. |
| `session_duration` | Numerical (Float) | Average session duration in seconds (10–1800s). Contains ~2% missing values. |
| `pages_viewed` | Numerical (Integer) | Total pages viewed across sessions. |
| `previous_purchases` | Numerical (Integer) | Lifetime previous purchase count. |
| `average_order_value` | Numerical (Float) | Historical average order value in USD. |
| `days_since_last_purchase` | Numerical (Integer) | Recency of last purchase in days (1–365). |
| `marketing_channel` | Categorical | Acquisition channel (`Direct`, `Organic Search`, `Social Media`, `Email`, `Paid Search`, `Referral`). Contains ~1.5% missing values. |
| `device_type` | Categorical | Primary device used (`Mobile`, `Desktop`, `Tablet`). |
| `discount_offered` | Numerical (Integer) | Promotional discount percentage offered (0–30%). |
| `membership_status` | Categorical | VIP program tier (`None`, `Standard`, `Premium`). |
| `purchase_status` | Target (Binary) | Whether the customer converted (1) or did not convert (0). |

---

## Dataset 2: Retail Sales Regression
- **File:** `data/retail_sales_regression.csv`
- **Total Records:** 5,025 (including 25 controlled duplicate records)
- **Task Type:** Supervised Continuous Regression
- **Target Variable:** `sales_quantity` (Units sold, 25–302 units)

### Feature Descriptions:
| Column | Type | Description |
|---|---|---|
| `observation_id` | Identifier | Unique observation identifier (`OBS_XXXXX`). Excluded during modeling. |
| `date` | Date / Time | Transaction date over a 2-year horizon (2024–2025). Used for chronological splitting. |
| `product_category` | Categorical | Product category (`Electronics`, `Home & Kitchen`, `Apparel`, `Books & Media`, `Health & Beauty`, `Sports & Outdoors`). |
| `product_price` | Numerical (Float) | Unit retail price ($8–$800). |
| `discount_percentage` | Numerical (Integer) | Promotional markdown (0–50%). |
| `advertising_spend` | Numerical (Float) | Daily ad campaign budget in USD ($50–$4,500). Contains ~2% missing values. |
| `historical_sales` | Numerical (Float) | 7-day lagged average daily sales. Contains ~1.5% missing values. |
| `inventory_level` | Numerical (Integer) | Stock on hand at start of day (50–2,000 units). |
| `store_region` | Categorical | Geographic market (`North America`, `Western Europe`, `Asia Pacific`, `Latin America`, `Middle East`). |
| `holiday_indicator` | Binary Flag | 1 if date is a public holiday, 0 otherwise. |
| `weekend_indicator` | Binary Flag | 1 if Saturday/Sunday, 0 otherwise. |
| `season` | Categorical | Climate season (`Winter`, `Spring`, `Summer`, `Fall`). |
| `competitor_price` | Numerical (Float) | Competitor reference price for similar item. |
| `sales_quantity` | Target (Continuous) | Number of units sold on the given observation. |

---

## Quality Artifacts & Preprocessing Needs
Both datasets deliberately include:
1. Missing values in numerical and categorical features to test statistical imputation (`mean`, `median`, `most_frequent`).
2. Duplicate records to test deduplication pipelines.
3. Natural non-linear relationships, price elasticity, and realistic Gaussian noise to avoid trivial 100% synthetic accuracy.
