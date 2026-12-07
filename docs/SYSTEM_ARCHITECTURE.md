# GeoPulse – System Architecture

## 1. System overview

GeoPulse is a prototype analytics pipeline that uses simulated GPS mobility records and retail-store locations to demonstrate hyper-local retail mobility analysis. The workflow combines Python data preparation, Snowflake storage, Apache Spark/Sedona spatial processing, and dbt transformations.

## 2. Logical architecture

```text
                 SYNTHETIC DATA GENERATION
              Python / Pandas / NumPy
                         |
             +-----------+-----------+
             |                       |
       GPS mobility data        Retail store data
       336,000 records              20 stores
             |                       |
             v                       v
        DATA PREPROCESSING       Store validation
        Python / Pandas
             |
             +------------------------------+
             |                              |
             v                              v
       SNOWFLAKE STORAGE              LOCAL SPATIAL PIPELINE
       GEOPULSE_DB                   PySpark + Apache Sedona
       RETAIL_ANALYTICS                     |
       + GPS_MOBILITY                       v
       + RETAIL_STORES                Point geometries
       + LOCATION GEOGRAPHY           EPSG:4326
             |                              |
             |                              v
             |                       Project to UTM 43N
             |                              |
             |                +-------------+-------------+
             |                |             |             |
             |                v             v             v
             |           Spatial join  Catchment       Potential
             |           (<500 m)      buffers         footfall
             |                         (250/500 m)     and dwell
             |                |             |             |
             |                +-------------+-------------+
             |                              |
             |                        CSV analysis outputs
             |
             v
       DBT TRANSFORMATION
       Source definitions
             |
       Staging models
       - stg_gps_mobility
       - stg_retail_stores
             |
       Mart model
       - store_hourly_visitors
             |
             v
       SNOWFLAKE ANALYTICS VIEWS
       Store / date / hour visitor summaries
```

## 3. Main components

### A. Data generation

Python scripts generate a synthetic mobility dataset for 1,000 simulated customers across seven days, sampled every 15 minutes, producing 336,000 GPS records. A separate dataset contains 20 simulated retail stores.

### B. Preprocessing

The preprocessing script checks and prepares GPS records, including timestamp parsing, required-field checks and coordinate validation. The processed dataset is used by the Snowflake loader and spatial analysis workflow.

### C. Snowflake storage

Snowflake stores the GPS and retail-store datasets in `GEOPULSE_DB.RETAIL_ANALYTICS`. The GPS table includes a native `LOCATION GEOGRAPHY` point created from longitude and latitude using `ST_MAKEPOINT`.

### D. Spark and Sedona spatial analytics

The local spatial workflow reads the cleaned GPS data, creates point geometries, validates the geometry output, projects coordinates to EPSG:32643 (UTM Zone 43N) for metre-based distance calculations, and performs proximity and catchment analysis.

Outputs include GPS-to-store matching summaries, 250m/500m catchment summaries, potential visit records, dwell-time summaries, and hourly/daily footfall summaries.

### E. dbt transformation

The dbt project defines the Snowflake source tables, creates two staging models and builds a store-hour visitor mart. The mart matches GPS points and store points within 500 metres and aggregates distinct customer IDs by store, date and hour. dbt tests validate key fields for null and duplicate values.

### F. Scalability experiment

A separate local Spark/Sedona benchmark tests synthetic planar point data at increasing input sizes, including one million GPS records. It is a local processing experiment, not a production distributed deployment.

## 4. Data flow

1. Generate synthetic GPS and store data.
2. Clean and validate GPS observations.
3. Load GPS and store data into Snowflake.
4. Create native Snowflake geographic points for GPS observations.
5. Run local Spark/Sedona geometry preparation and validation.
6. Perform spatial proximity joins and catchment analysis.
7. Estimate potential visits and dwell time from repeated nearby observations.
8. Run dbt staging and mart models against Snowflake source tables.
9. Validate dbt models and inspect store-hour summaries.
10. Record scalability benchmark results.

## 5. Technology stack

| Layer | Technology |
|---|---|
| Programming | Python |
| Data preparation | Pandas, NumPy |
| Cloud data warehouse | Snowflake |
| Spatial processing | Apache Spark, Apache Sedona |
| Geometry validation / support | Shapely |
| Transformations and tests | dbt Core, dbt-snowflake |
| Development | Visual Studio Code |
| Version control | Git, GitHub |

## 6. Security and operational notes

- Keep Snowflake credentials and tokens in local environment/profile configuration; do not commit secrets.
- Generated raw and processed data files are excluded from Git where configured.
- The Spark worker environment uses a separate Python 3.11 virtual environment.
- The benchmark uses local Spark execution (`local[2]`).

## 7. Scope boundaries and limitations

- The mobility records are synthetic, not actual customer tracking data.
- Proximity matches and inferred potential visits do not confirm entry into a store or a purchase.
- Catchment buffers are distance-based analytical zones, not verified trade-area boundaries.
- The current dbt mart calculates 500m distance matches directly from Snowflake geography points; Sedona catchment outputs are a separate analysis workflow.
- The scalability benchmark uses synthetic planar coordinates and local execution, not a production cluster.
