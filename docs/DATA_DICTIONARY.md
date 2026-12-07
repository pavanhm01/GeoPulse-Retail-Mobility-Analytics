# GeoPulse – Data Dictionary

## 1. Purpose

This document describes the principal source datasets and analytical outputs used in the GeoPulse prototype. Source fields are listed where their names and meanings are established by the implemented pipeline. Derived-output descriptions are kept at the level supported by the current implementation.

## 2. GPS mobility dataset

**Source file:** `data/raw/` generated GPS dataset  
**Processed file:** `data/processed/cleaned_gps_mobility.csv`  
**Snowflake table:** `GEOPULSE_DB.RETAIL_ANALYTICS.GPS_MOBILITY`

| Field | Meaning | Expected representation | Notes |
|---|---|---|---|
| `event_id` | Unique GPS observation identifier | Identifier / string-like value | Used to identify an individual ping |
| `customer_id` | Simulated customer identifier | Identifier / string-like value | Represents one of the generated customers |
| `timestamp` | Observation date and time | Datetime / timestamp | Observations are generated at 15-minute intervals |
| `latitude` | Latitude of the observation | Numeric, decimal degrees | Valid latitude range: -90 to 90 |
| `longitude` | Longitude of the observation | Numeric, decimal degrees | Valid longitude range: -180 to 180 |
| `accuracy_m` | Simulated GPS accuracy | Numeric, metres | Accuracy metadata associated with the observation |
| `LOCATION` | Snowflake geographic point | Snowflake `GEOGRAPHY` | Created from longitude and latitude with `ST_MAKEPOINT` |

### Dataset scale

- 1,000 simulated customers
- 7 days
- 336 observations per customer
- 336,000 GPS records total

## 3. Retail store dataset

**Source file:** `data/raw/stores.csv`  
**Snowflake table:** `GEOPULSE_DB.RETAIL_ANALYTICS.RETAIL_STORES`

| Field | Meaning | Expected representation | Notes |
|---|---|---|---|
| `store_id` | Unique store identifier | Identifier / string-like value | Identifies one of the 20 generated stores |
| `store_name` | Store name | Text | Synthetic store name |
| `store_category` | Retail category | Text | Category assigned to the store |
| `latitude` | Store latitude | Numeric, decimal degrees | Geographic coordinate |
| `longitude` | Store longitude | Numeric, decimal degrees | Geographic coordinate |

## 4. Spatial processing fields and concepts

| Field / concept | Meaning | Notes |
|---|---|---|
| Point geometry | Spatial representation of a GPS observation | Constructed from longitude and latitude |
| SRID 4326 | Geographic coordinate reference system | Used for longitude/latitude point representation |
| EPSG:32643 | WGS 84 / UTM Zone 43N projected coordinate system | Used by the spatial workflow for metre-based distance calculations |
| Store proximity | Distance between a GPS point and a store location | Matching thresholds include 50m and 500m in different analysis stages |
| Catchment radius | Distance buffer around a store | 250m and 500m analytical buffers |
| GPS-store matching pair | One GPS observation matched to one store under a distance condition | One GPS event may match multiple stores |

## 5. Derived analytical outputs

| Output | Grain / scale | Description |
|---|---|---|
| `gps_with_geometry.csv` | GPS observation | GPS records enriched with point geometry representation |
| `store_spatial_summary.csv` | Store | Summary of GPS-to-store spatial matching |
| `retail_catchment_details.csv` | Store and GPS/catchment match | Detailed records for the catchment analysis |
| `retail_catchment_summary.csv` | Store and catchment radius | Summary for 250m and 500m catchments |
| `customer_potential_visits.csv` | Potential customer-store visit | Inferred from consecutive nearby observations |
| `store_footfall_summary.csv` | Store | Aggregated potential-visit and dwell-time statistics |
| `hourly_footfall_summary.csv` | Hour | Hourly potential-footfall summary |
| `daily_footfall_summary.csv` | Date | Daily potential-footfall summary |
| `benchmark_results.csv` | Benchmark run | Input size, store count, match count, runtime and processing rate |

## 6. dbt model fields

### `stg_gps_mobility`

The staging model selects the GPS event ID, customer ID, normalized GPS timestamp, latitude, longitude, accuracy and Snowflake `LOCATION` geography. It filters out records with missing required identifiers, timestamps or location values and timestamps that cannot be parsed.

### `stg_retail_stores`

The staging model selects store ID, name, category, latitude and longitude, and constructs `STORE_LOCATION` from the coordinates using `ST_MAKEPOINT`.

### `store_hourly_visitors`

The mart aggregates GPS-to-store proximity matches into store/date/hour groups.

| Output field | Meaning |
|---|---|
| `STORE_ID` | Store identifier |
| `STORE_NAME` | Store name |
| `STORE_CATEGORY` | Store category |
| `VISIT_DATE` | Date of the GPS observation |
| `VISIT_HOUR` | Hour component of the GPS timestamp |
| `UNIQUE_VISITORS` | Distinct customer IDs within that store/date/hour group |

`UNIQUE_VISITORS` is distinct within each store-hour group. A customer may be counted again in another hour or at another store.

## 7. Important interpretation notes

1. The customer IDs and movement records are synthetic.
2. A proximity match does not prove a physical store visit.
3. The 50m potential-visit threshold and 250m/500m catchment radii are analytical assumptions.
4. Dwell time is estimated from 15-minute samples and is not a precise measurement of time inside a store.
5. The 500m catchment count is cumulative and includes matches within 250m; it is not an exclusive 250–500m ring.
6. Store-hour distinct visitor counts cannot be added together and interpreted as globally unique customers.
7. The benchmark uses synthetic planar metre coordinates and is separate from the geographic GPS analysis.
