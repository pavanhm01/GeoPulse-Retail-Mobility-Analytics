
import pandas as pd
from pathlib import Path
from itertools import combinations

# --------------------------------------------------
# PROJECT PATHS
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[2]

INPUT_FILE = BASE_DIR / "data" / "processed" / "customer_potential_visits.csv"
OUTPUT_DIR = BASE_DIR / "reports" / "week_3"

OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# --------------------------------------------------
# LOAD AND VALIDATE DATA
# --------------------------------------------------

df = pd.read_csv(INPUT_FILE)

required_columns = [
    "customer_id",
    "store_id",
    "visit_start",
    "visit_end",
    "dwell_time_minutes"
]

missing_columns = [
    col for col in required_columns if col not in df.columns
]

if missing_columns:
    raise ValueError(f"Missing required columns: {missing_columns}")

df["visit_start"] = pd.to_datetime(df["visit_start"], errors="coerce")
df["visit_end"] = pd.to_datetime(df["visit_end"], errors="coerce")

if df[required_columns].isnull().any().any():
    raise ValueError("Missing values found in required columns.")

if (df["visit_start"] > df["visit_end"]).any():
    raise ValueError("Invalid visit time ranges found.")

print("\n========== CUSTOMER MOVEMENT ANALYSIS ==========")

# --------------------------------------------------
# 1. CUSTOMER SUMMARY
# --------------------------------------------------

customer_summary = (
    df.groupby("customer_id")
    .agg(
        total_visits=("visit_start", "count"),
        unique_stores=("store_id", "nunique"),
        total_dwell_minutes=("dwell_time_minutes", "sum")
    )
    .reset_index()
)

customer_summary["multiple_store_customer"] = (
    customer_summary["unique_stores"] > 1
)

# --------------------------------------------------
# 2. CHRONOLOGICAL CUSTOMER MOVEMENT
# --------------------------------------------------

df = df.sort_values(
    ["customer_id", "visit_start", "visit_end"]
).copy()

grouped = df.groupby("customer_id")

df["previous_store"] = grouped["store_id"].shift(1)
df["previous_visit_end"] = grouped["visit_end"].shift(1)

df["time_gap_hours"] = (
    (df["visit_start"] - df["previous_visit_end"])
    .dt.total_seconds() / 3600
)

movement = df[
    df["previous_store"].notna()
    & (df["previous_store"] != df["store_id"])
].copy()

# Detailed movement records

movement_details = movement[
    [
        "customer_id",
        "previous_store",
        "store_id",
        "previous_visit_end",
        "visit_start",
        "time_gap_hours"
    ]
].rename(columns={
    "previous_store": "from_store",
    "store_id": "to_store",
    "previous_visit_end": "previous_visit_end",
    "visit_start": "next_visit_start",
    "time_gap_hours": "gap_hours"
})

# --------------------------------------------------
# 3. STORE-TO-STORE MOVEMENT SUMMARY
# --------------------------------------------------

movement_summary = (
    movement.groupby(["previous_store", "store_id"])
    .agg(
        movement_records=("customer_id", "count"),
        unique_customers=("customer_id", "nunique"),
        average_gap_hours=("time_gap_hours", "mean"),
        minimum_gap_hours=("time_gap_hours", "min"),
        maximum_gap_hours=("time_gap_hours", "max")
    )
    .reset_index()
    .rename(columns={
        "previous_store": "from_store",
        "store_id": "to_store"
    })
    .sort_values(
        "unique_customers",
        ascending=False
    )
)

# --------------------------------------------------
# 4. CUSTOMER OVERLAP BETWEEN STORES
# --------------------------------------------------

store_customers = (
    df.groupby("store_id")["customer_id"]
    .apply(set)
    .to_dict()
)

overlap_records = []

for store_a, store_b in combinations(sorted(store_customers), 2):

    customers_a = store_customers[store_a]
    customers_b = store_customers[store_b]

    common = customers_a.intersection(customers_b)
    union = customers_a.union(customers_b)

    overlap_records.append({
        "store_a": store_a,
        "store_b": store_b,
        "customers_store_a": len(customers_a),
        "customers_store_b": len(customers_b),
        "common_customers": len(common),
        "overlap_percentage_a": (
            len(common) / len(customers_a) * 100
            if customers_a else 0
        ),
        "overlap_percentage_b": (
            len(common) / len(customers_b) * 100
            if customers_b else 0
        ),
        "jaccard_similarity": (
            len(common) / len(union) * 100
            if union else 0
        )
    })

overlap_summary = pd.DataFrame(overlap_records)

overlap_summary = overlap_summary.sort_values(
    "jaccard_similarity",
    ascending=False
)

# --------------------------------------------------
# 5. DATA VALIDATION
# --------------------------------------------------

negative_gaps = (movement_details["gap_hours"] < 0).sum()
zero_gaps = (movement_details["gap_hours"] == 0).sum()

validation_results = {
    "source_records": len(df),
    "unique_customers": df["customer_id"].nunique(),
    "unique_stores": df["store_id"].nunique(),
    "missing_required_values": df[required_columns].isnull().sum().sum(),
    "duplicate_visit_records": df.duplicated(
        ["customer_id", "store_id", "visit_start", "visit_end"]
    ).sum(),
    "invalid_time_ranges": (df["visit_start"] > df["visit_end"]).sum(),
    "movement_transitions": len(movement_details),
    "negative_time_gaps": int(negative_gaps),
    "zero_time_gaps": int(zero_gaps),
    "store_pairs_analyzed": len(overlap_summary)
}

validation_df = pd.DataFrame(
    list(validation_results.items()),
    columns=["validation_metric", "result"]
)

# --------------------------------------------------
# 6. SAVE OUTPUT FILES
# --------------------------------------------------

customer_summary.to_csv(
    OUTPUT_DIR / "customer_movement_summary.csv",
    index=False
)

movement_details.to_csv(
    OUTPUT_DIR / "customer_movement_transitions.csv",
    index=False
)

movement_summary.to_csv(
    OUTPUT_DIR / "store_movement_summary.csv",
    index=False
)

overlap_summary.to_csv(
    OUTPUT_DIR / "customer_store_overlap.csv",
    index=False
)

validation_df.to_csv(
    OUTPUT_DIR / "movement_validation_results.csv",
    index=False
)

# --------------------------------------------------
# 7. DISPLAY FINAL RESULTS
# --------------------------------------------------

print("\nCUSTOMER SUMMARY")
print("------------------------------")
print("Total potential visits:", len(df))
print("Unique customers:", df["customer_id"].nunique())
print("Unique stores:", df["store_id"].nunique())

print(
    "Customers associated with multiple stores:",
    customer_summary["multiple_store_customer"].sum()
)

print("\nMOVEMENT ANALYSIS")
print("------------------------------")
print("Movement transitions:", len(movement_details))
print("Unique directed store combinations:", len(movement_summary))
print("Negative time gaps:", negative_gaps)
print("Zero time gaps:", zero_gaps)

if len(movement_details) > 0:
    print(
        "Average time gap (hours):",
        round(movement_details["gap_hours"].mean(), 2)
    )

    print("\nTop Store Movement Combinations:")
    print(movement_summary.head(10).to_string(index=False))

print("\nCUSTOMER OVERLAP ANALYSIS")
print("------------------------------")
print("Store pairs analyzed:", len(overlap_summary))

print("\nTop 10 Store Overlap Pairs:")
print(overlap_summary.head(10).to_string(index=False))

print("\nDATA VALIDATION")
print("------------------------------")
print(validation_df.to_string(index=False))

print("\nAll five output files generated successfully!")
print("Output folder:", OUTPUT_DIR)
