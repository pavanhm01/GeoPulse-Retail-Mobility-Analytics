import os
import pandas as pd


# ==========================================
# 1. PROJECT CONFIGURATION
# ==========================================

INPUT_FILE = (
    "data/processed/customer_store_spatial_join.csv"
)

OUTPUT_DIR = "data/processed"

# Analytical assumptions
PROXIMITY_THRESHOLD = 50
TIME_INTERVAL = 15
MINIMUM_OBSERVATIONS = 2
EXTENDED_VISIT_THRESHOLD = 120


# ==========================================
# 2. LOAD AND PREPARE GPS DATA
# ==========================================

def load_and_prepare_data():
    """Load GPS-store spatial join data and prepare observations."""

    print("\nLoading spatial join dataset...")

    data = pd.read_csv(INPUT_FILE)

    print("Total spatial join records:", len(data))

    # Convert timestamp into datetime format
    data["timestamp"] = pd.to_datetime(
        data["timestamp"]
    )

    # Keep only the nearest store for each GPS event
    data = data.sort_values(
        "distance_m"
    ).drop_duplicates(
        subset="event_id",
        keep="first"
    )

    print("Unique GPS events:", len(data))

    # Retain observations within the selected proximity
    data = data[
        data["distance_m"] <= PROXIMITY_THRESHOLD
    ].copy()

    print(
        "Observations within",
        PROXIMITY_THRESHOLD,
        "metres:",
        len(data)
    )

    # Sort observations chronologically
    data = data.sort_values(
        ["customer_id", "store_id", "timestamp"]
    ).reset_index(drop=True)

    return data


# ==========================================
# 3. DETECT POTENTIAL CUSTOMER VISITS
# ==========================================

def detect_potential_visits(data):
    """Identify continuous customer observations near stores."""

    print("\nDetecting potential customer visits...")

    # Calculate time difference between consecutive observations
    grouped = data.groupby(
        ["customer_id", "store_id"]
    )

    data["time_gap"] = (
        grouped["timestamp"]
        .diff()
        .dt.total_seconds()
        .div(60)
    )

    # Start a new visit when the time gap is not exactly 15 minutes
    data["new_visit"] = (
        data["time_gap"].isna()
        | (data["time_gap"] != TIME_INTERVAL)
    )

    # Assign a visit number to each continuous sequence
    data["visit_number"] = (
        data.groupby(
            ["customer_id", "store_id"]
        )["new_visit"]
        .cumsum()
    )

    # Group observations into potential visits
    visits = (
        data.groupby(
            [
                "customer_id",
                "store_id",
                "visit_number"
            ]
        )
        .agg(
            store_name=("store_name", "first"),
            store_category=("store_category", "first"),
            visit_start=("timestamp", "min"),
            visit_end=("timestamp", "max"),
            observations=("event_id", "count"),
            average_distance_m=("distance_m", "mean")
        )
        .reset_index()
    )

    # Remove sequences with fewer than two observations
    visits = visits[
        visits["observations"] >= MINIMUM_OBSERVATIONS
    ].copy()

    # Estimate observed dwell duration
    visits["dwell_time_minutes"] = (
        visits["observations"] - 1
    ) * TIME_INTERVAL

    # Classify visit duration without deleting long observations
    visits["duration_category"] = visits[
        "dwell_time_minutes"
    ].apply(
        lambda duration: (
            "Extended Duration"
            if duration > EXTENDED_VISIT_THRESHOLD
            else "Normal Duration"
        )
    )

    # Extract visit date and starting hour
    visits["visit_date"] = (
        visits["visit_start"].dt.date
    )

    visits["visit_hour"] = (
        visits["visit_start"].dt.hour
    )

    # Round average distance
    visits["average_distance_m"] = (
        visits["average_distance_m"].round(2)
    )

    print("Potential visits detected:", len(visits))

    return visits


# ==========================================
# 4. GENERATE STORE-LEVEL FOOTFALL SUMMARY
# ==========================================

def generate_store_summary(visits):
    """Generate store-level footfall statistics."""

    print("\nGenerating store-level summary...")

    summary = (
        visits.groupby(
            [
                "store_id",
                "store_name",
                "store_category"
            ]
        )
        .agg(
            total_visits=("customer_id", "count"),

            unique_customers=("customer_id", "nunique"),

            average_dwell_time=(
                "dwell_time_minutes",
                "mean"
            ),

            total_dwell_time=(
                "dwell_time_minutes",
                "sum"
            ),

            normal_duration_visits=(
                "duration_category",
                lambda values: (
                    values == "Normal Duration"
                ).sum()
            ),

            extended_duration_visits=(
                "duration_category",
                lambda values: (
                    values == "Extended Duration"
                ).sum()
            )
        )
        .reset_index()
    )

    summary["average_dwell_time"] = (
        summary["average_dwell_time"].round(2)
    )

    return summary.sort_values(
        "total_visits",
        ascending=False
    )


# ==========================================
# 5. GENERATE HOURLY FOOTFALL SUMMARY
# ==========================================

def generate_hourly_summary(visits):
    """Calculate potential visits by starting hour."""

    print("\nGenerating hourly footfall summary...")

    summary = (
        visits.groupby("visit_hour")
        .agg(
            total_visits=("customer_id", "count"),
            unique_customers=("customer_id", "nunique"),
            average_dwell_time=(
                "dwell_time_minutes",
                "mean"
            )
        )
        .reset_index()
    )

    summary["average_dwell_time"] = (
        summary["average_dwell_time"].round(2)
    )

    return summary.sort_values("visit_hour")


# ==========================================
# 6. GENERATE DAILY FOOTFALL SUMMARY
# ==========================================

def generate_daily_summary(visits):
    """Calculate potential visits by date."""

    print("\nGenerating daily footfall summary...")

    summary = (
        visits.groupby("visit_date")
        .agg(
            total_visits=("customer_id", "count"),
            unique_customers=("customer_id", "nunique"),
            average_dwell_time=(
                "dwell_time_minutes",
                "mean"
            )
        )
        .reset_index()
    )

    summary["average_dwell_time"] = (
        summary["average_dwell_time"].round(2)
    )

    return summary.sort_values("visit_date")


# ==========================================
# 7. SAVE ALL ANALYSIS OUTPUTS
# ==========================================

def save_outputs(
    visits,
    store_summary,
    hourly_summary,
    daily_summary
):
    """Save all generated reports as CSV files."""

    print("\nSaving analysis outputs...")

    os.makedirs(
        OUTPUT_DIR,
        exist_ok=True
    )

    visits.to_csv(
        os.path.join(
            OUTPUT_DIR,
            "customer_potential_visits.csv"
        ),
        index=False
    )

    store_summary.to_csv(
        os.path.join(
            OUTPUT_DIR,
            "store_footfall_summary.csv"
        ),
        index=False
    )

    hourly_summary.to_csv(
        os.path.join(
            OUTPUT_DIR,
            "hourly_footfall_summary.csv"
        ),
        index=False
    )

    daily_summary.to_csv(
        os.path.join(
            OUTPUT_DIR,
            "daily_footfall_summary.csv"
        ),
        index=False
    )

    print("All output files saved successfully.")


# ==========================================
# 8. MAIN EXECUTION
# ==========================================

def main():

    print("=" * 55)
    print("GEOPULSE - CUSTOMER FOOTFALL ANALYSIS")
    print("=" * 55)

    # Load and prepare data
    data = load_and_prepare_data()

    # Detect potential visits
    visits = detect_potential_visits(data)

    if visits.empty:
        print("No potential visits detected.")
        return

    # Generate summaries
    store_summary = generate_store_summary(visits)

    hourly_summary = generate_hourly_summary(visits)

    daily_summary = generate_daily_summary(visits)

    # Save outputs
    save_outputs(
        visits,
        store_summary,
        hourly_summary,
        daily_summary
    )

    # Display results
    print("\n" + "=" * 55)
    print("CUSTOMER FOOTFALL ANALYSIS RESULTS")
    print("=" * 55)

    print("\nTotal potential visits:", len(visits))

    print(
        "Unique customers:",
        visits["customer_id"].nunique()
    )

    print(
        "Unique stores:",
        visits["store_id"].nunique()
    )

    print(
        "Average observed dwell time:",
        round(visits["dwell_time_minutes"].mean(), 2),
        "minutes"
    )

    print(
        "Normal-duration visits:",
        (visits["duration_category"] == "Normal Duration").sum()
    )

    print(
        "Extended-duration visits:",
        (visits["duration_category"] == "Extended Duration").sum()
    )

    print("\nSTORE-LEVEL FOOTFALL:")

    print(
        store_summary.to_string(index=False)
    )

    print("\nHOURLY FOOTFALL:")

    print(
        hourly_summary.to_string(index=False)
    )

    print("\nDAILY FOOTFALL:")

    print(
        daily_summary.to_string(index=False)
    )

    print("\n" + "=" * 55)
    print("CUSTOMER FOOTFALL ANALYSIS COMPLETED")
    print("=" * 55)


# ==========================================
# 9. PROGRAM ENTRY POINT
# ==========================================

if __name__ == "__main__":
    main()