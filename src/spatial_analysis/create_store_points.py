import pandas as pd
from shapely.geometry import Point

print("GeoPulse - Retail Store Spatial Processing")
print("-------------------------------------------")

# Load retail store dataset
stores = pd.read_csv("data/raw/stores.csv")

print("Total stores loaded:", len(stores))

# Convert coordinates into Shapely Point geometry
stores["geometry"] = stores.apply(
    lambda row: Point(row["longitude"], row["latitude"]).wkt,
    axis=1
)

# Display spatial data
print("\nStore spatial points:")

print(
    stores[
        ["store_id", "store_name", "latitude", "longitude", "geometry"]
    ].head(10).to_string(index=False)
)

# Save processed spatial data
output_path = "data/processed/stores_with_geometry.csv"

stores.to_csv(output_path, index=False)

print("\nSpatial processing completed!")
print("Total spatial points created:", len(stores))
print("Output saved to:", output_path)