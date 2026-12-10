
import pandas as pd
from pathlib import Path

# --------------------------------------------------
# PROJECT PATHS
# --------------------------------------------------

BASE_DIR = Path(__file__).resolve().parents[2]

OVERLAP_FILE = BASE_DIR / "reports" / "week_3" / "customer_store_overlap.csv"
MOVEMENT_FILE = BASE_DIR / "reports" / "week_3" / "store_movement_summary.csv"

OUTPUT_DIR = BASE_DIR / "reports" / "week_3"
OUTPUT_DIR.mkdir(parents=True, exist_ok=True)

# --------------------------------------------------
# LOAD DATA
# --------------------------------------------------

overlap = pd.read_csv(OVERLAP_FILE)
movement = pd.read_csv(MOVEMENT_FILE)

print("\n========== STORE CANNIBALIZATION ANALYSIS ==========")

# --------------------------------------------------
# DATA VALIDATION
# --------------------------------------------------

required_overlap = [
    "store_a",
    "store_b",
    "customers_store_a",
    "customers_store_b",
    "common_customers",
    "jaccard_similarity"
]

required_movement = [
    "from_store",
    "to_store",
    "movement_records",
    "unique_customers"
]

if not set(required_overlap).issubset(overlap.columns):
    raise ValueError("Required customer overlap columns are missing.")

if not set(required_movement).issubset(movement.columns):
    raise ValueError("Required movement columns are missing.")

if overlap[required_overlap].isnull().any().any():
    raise ValueError("Missing values found in overlap dataset.")

if movement[required_movement].isnull().any().any():
    raise ValueError("Missing values found in movement dataset.")

if overlap.duplicated(["store_a", "store_b"]).any():
    raise ValueError("Duplicate store pairs found.")

# --------------------------------------------------
# COMBINE MOVEMENT DATA IN BOTH DIRECTIONS
# --------------------------------------------------

movement["pair_key"] = movement.apply(
    lambda row: tuple(sorted([row["from_store"], row["to_store"]])),
    axis=1
)

movement_summary = (
    movement.groupby("pair_key")
    .agg(
        total_movement_records=("movement_records", "sum"),
        directional_movement_combinations=("from_store", "count")
    )
    .reset_index()
)

movement_summary[["store_a", "store_b"]] = pd.DataFrame(
    movement_summary["pair_key"].tolist(),
    index=movement_summary.index
)

movement_summary = movement_summary.drop(columns=["pair_key"])

# --------------------------------------------------
# MERGE CUSTOMER OVERLAP AND MOVEMENT
# --------------------------------------------------

analysis = overlap.merge(
    movement_summary,
    on=["store_a", "store_b"],
    how="left"
)

analysis["total_movement_records"] = (
    analysis["total_movement_records"].fillna(0).astype(int)
)

analysis["directional_movement_combinations"] = (
    analysis["directional_movement_combinations"]
    .fillna(0)
    .astype(int)
)

# --------------------------------------------------
# CALCULATE CANNIBALIZATION RISK
# --------------------------------------------------

analysis["risk_score"] = analysis["jaccard_similarity"]

analysis["risk_category"] = pd.cut(
    analysis["risk_score"],
    bins=[-0.001, 25, 40, 100],
    labels=["Low", "Medium", "High"]
)

analysis["risk_category"] = (
    analysis["risk_category"].astype(str)
)

# --------------------------------------------------
# RANK STORE PAIRS
# --------------------------------------------------

analysis = analysis.sort_values(
    ["risk_score", "common_customers"],
    ascending=False
).reset_index(drop=True)

analysis.insert(
    0,
    "risk_rank",
    range(1, len(analysis) + 1)
)

# --------------------------------------------------
# CREATE RISK SUMMARY
# --------------------------------------------------

risk_summary = (
    analysis.groupby("risk_category", observed=False)
    .agg(
        store_pairs=("risk_category", "count"),
        average_risk_score=("risk_score", "mean"),
        total_shared_customer_counts=("common_customers", "sum")
    )
    .reset_index()
)

risk_summary["average_risk_score"] = (
    risk_summary["average_risk_score"].round(2)
)

# --------------------------------------------------
# VALIDATION
# --------------------------------------------------

validation = {
    "total_store_pairs": len(analysis),
    "missing_values": int(analysis.isnull().sum().sum()),
    "duplicate_store_pairs": int(
        analysis.duplicated(["store_a", "store_b"]).sum()
    ),
    "invalid_risk_scores": int(
        (~analysis["risk_score"].between(0, 100)).sum()
    ),
    "high_risk_pairs": int(
        (analysis["risk_category"] == "High").sum()
    ),
    "medium_risk_pairs": int(
        (analysis["risk_category"] == "Medium").sum()
    ),
    "low_risk_pairs": int(
        (analysis["risk_category"] == "Low").sum()
    )
}

# --------------------------------------------------
# SAVE CSV OUTPUTS
# --------------------------------------------------

analysis.to_csv(
    OUTPUT_DIR / "store_cannibalization_analysis.csv",
    index=False
)

risk_summary.to_csv(
    OUTPUT_DIR / "store_cannibalization_summary.csv",
    index=False
)

# --------------------------------------------------
# GENERATE MARKDOWN REPORT
# --------------------------------------------------

top_pairs = analysis.head(10)

report = f"""# Store Cannibalization Analysis Report

## Objective

Identify retail store pairs with significant customer overlap
and examine their observed potential movement patterns.

## Dataset

- Store pairs analyzed: {len(analysis)}
- Source: Synthetic GPS mobility analysis
- Customer overlap records: {len(overlap)}
- Directed movement combinations: {len(movement)}

## Risk Classification

- High: Jaccard similarity >= 40%
- Medium: Jaccard similarity >= 25% and < 40%
- Low: Jaccard similarity < 25%

These are project-defined analytical screening thresholds.

## Risk Summary

{risk_summary.to_string(index=False)}

## Top 10 Store Pairs

{top_pairs.to_string(index=False)}

## Validation Results

{pd.DataFrame(list(validation.items()), columns=["Metric", "Result"]).to_string(index=False)}

## Limitations

- The dataset contains synthetic GPS mobility records.
- Customer overlap does not prove sales cannibalization.
- Movement records do not establish actual direct journeys.
- Sales, revenue, profitability and customer purchase data
  are not included in this analysis.
- Risk categories are screening indicators, not statistically
  validated business conclusions.

## Conclusion

The analysis ranks store pairs based on customer overlap
and supplements the results with directional movement counts.
High-overlap pairs can be prioritized for further investigation.
"""

with open(
    OUTPUT_DIR / "store_cannibalization_report.md",
    "w",
    encoding="utf-8"
) as file:
    file.write(report)

# --------------------------------------------------
# DISPLAY RESULTS
# --------------------------------------------------

print("\nTOTAL STORE PAIRS:", len(analysis))

print("\nRISK CLASSIFICATION")
print(risk_summary.to_string(index=False))

print("\nTOP 10 CANNIBALIZATION RISK PAIRS")
print(
    analysis[
        [
            "risk_rank",
            "store_a",
            "store_b",
            "common_customers",
            "jaccard_similarity",
            "total_movement_records",
            "risk_category"
        ]
    ].head(10).to_string(index=False)
)

print("\nVALIDATION RESULTS")

for key, value in validation.items():
    print(f"{key}: {value}")

print("\nAll three output files generated successfully!")
print("Output folder:", OUTPUT_DIR)
