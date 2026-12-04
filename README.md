# GeoPulse: Hyper-Local Retail Mobility Analytics

## Project Overview
GeoPulse is a data analytics project designed to analyze hyper-local retail mobility patterns using anonymized and synthetic GPS movement data.

The project aims to understand customer movement, estimate store footfall, identify retail catchment areas, and generate insights that support better retail location and business decisions.

## Objectives
- Generate and analyze synthetic GPS mobility data.
- Clean, preprocess, and validate location records.
- Analyze spatial movement patterns and retail catchment areas.
- Estimate hourly footfall around retail locations.
- Identify store cannibalization opportunities and risks.
- Build interactive dashboards and visualizations.
- Automate data processing and reporting workflows.

## Planned Technologies
- Python
- Pandas and PySpark
- Apache Sedona
- Snowflake
- dbt
- React
- Kepler.gl
- Apache Airflow

*Technology integration will be implemented and validated during project development.*

## Project Structure
```text
GeoPulse-Retail-Mobility-Analytics/
├── data/
│   ├── raw/
│   └── processed/
├── notebooks/
├── src/
│   ├── data_generation/
│   ├── preprocessing/
│   └── spatial_analysis/
├── snowflake/
│   └── sql/
├── dbt_project/
├── dashboard/
│   ├── frontend/
│   └── components/
├── airflow/
│   └── dags/
├── reports/
└── documentation/
```

## Project Deliverables
- Source code
- Cleaned and processed datasets
- Data analysis and visualizations
- Interactive dashboard
- Project documentation
- Final project report and presentation

## Data Privacy
This project uses synthetic and anonymized mobility data. It does not require tracking real individuals.

## Project Status
🚧 Initial setup and development in progress.
## Development Progress

## Development Progress

### Day 1 – Synthetic GPS Data Generation ✅

**Completed:**
- Created a Python-based GPS data generator.
- Generated 1,000 synthetic customers.
- Generated 20 synthetic retail stores.
- Simulated 7 days of GPS records.
- Generated 336,000 GPS records.
- Exported GPS mobility and retail store datasets into CSV format.
- Verified dataset structure and missing values.

### Day 2 – Realistic GPS Movement Simulation ✅

**Completed:**
- Improved the GPS data generator to simulate customer journeys.
- Generated customer starting locations.
- Simulated travel towards nearby retail stores.
- Added store visit and dwell periods.
- Simulated return journeys towards customer starting locations.
- Added small GPS coordinate variations.
- Verified customer movement using Pandas.

**Validation Results:**

| Validation | Result |
|---|---:|
| Total customers | 1,000 |
| Total stores | 20 |
| Total GPS records | 336,000 |
| Records per customer | 336 |
| GPS columns | 6 |
| Unique positions for sample customer | 336 |

**Technologies Used:** Python, Pandas, Random.

**Note:** All customer movement and location data are synthetically generated.
### Day 3 – GPS Data Cleaning and Validation ✅

**Completed:**
- Created a Python preprocessing script using Pandas.
- Loaded the raw GPS mobility dataset.
- Checked and handled missing values.
- Removed duplicate event IDs.
- Converted timestamps into datetime format.
- Validated latitude and longitude ranges.
- Applied a GPS accuracy threshold of 0–100 metres.
- Generated the cleaned GPS mobility dataset.
- Saved the processed dataset in `data/processed/`.

**Validation Results:**

| Validation | Result |
|---|---:|
| Original records | 336,000 |
| Cleaned records | 336,000 |
| Missing values | 0 |
| Duplicate event IDs | 0 |
| Invalid timestamps | 0 |
| Invalid coordinates | 0 |
| Records removed | 0 |

**Technologies Used:** Python, Pandas.

**Output:** `data/processed/cleaned_gps_mobility.csv`

### Overall Project Status

Development in progress.
### Overall Project Status
## Week 1 Progress

### Day 4 – Snowflake Database Setup
- Created the `GEOPULSE_DB` database and `RETAIL_ANALYTICS` schema.
- Created `GPS_MOBILITY` and `RETAIL_STORES` tables.
- Configured Python connectivity using the Snowflake Connector and browser-based OAuth.
- Created database connection and data-loading scripts.

### Day 5 – Data Loading and Verification
- Uploaded 336,000 cleaned GPS mobility records to Snowflake.
- Uploaded 20 retail store records.
- Verified both table record counts successfully.
- Used chunked data loading with `write_pandas`.

### Week 1 Summary
- Generated synthetic GPS data for 1,000 customers across 7 days.
- Simulated customer movement, store visits, dwell periods, and return journeys.
- Cleaned and validated 336,000 GPS records.
- Loaded and verified all records in Snowflake.

**Note:** All GPS movement data is synthetic and created for this project. It does not represent real customer tracking.
🚧 Development in progress.




## Week 2 Progress

### Day 1 – PySpark Setup and Spatial Distance Analysis ✅

**Completed:**
- Installed and configured Java JDK 21.
- Installed and verified PySpark.
- Installed Apache Sedona and Shapely.
- Created a Spark session and tested DataFrame processing.
- Loaded 336,000 cleaned GPS records using PySpark.
- Prepared geographical point geometries for 20 retail stores.
- Implemented the Haversine formula to calculate distances in metres.
- Compared GPS events against all 20 retail stores.
- Identified the nearest store for each GPS event.
- Exported the results to CSV format.

**Validation Results:**

| Metric | Result |
|---|---:|
| GPS records processed | 336,000 |
| Retail stores | 20 |
| Distance comparisons | 6,720,000 |
| Nearest-store records | 336,000 |
| Output columns | 7 |

**Technologies Used:** Python, PySpark, Apache Sedona, Shapely, Pandas.

**Output:** `data/processed/customer_nearest_stores.csv`

**Note:** Nearest-store identification does not necessarily indicate an actual store visit. Store visit detection will be handled in subsequent analysis.

### Upcoming Work – Week 2

- Day 2: Spatial data processing using Apache Sedona.
- Day 3: Spatial joins.
- Day 4: Retail catchment area analysis.
- Day 5: Customer footfall analysis and verification.

**Status:** Week 1 Completed | Week 2 Day 1 Completed

### Day 2 – Spatial Data Processing and Geometry Validation ✅

**Completed Tasks:**

- Integrated Apache Sedona 1.9.1 with PySpark 4.1.1.
- Configured the Spark environment with Java JDK 21.
- Executed spatial SQL functions using Apache Sedona.
- Converted GPS latitude and longitude coordinates into spatial geometries.
- Assigned WGS84 coordinate reference system (EPSG:4326).
- Processed 336,000 GPS mobility records.
- Generated Well-Known Text (WKT) representations.
- Validated spatial geometries using Sedona functions.
- Corrected and verified the SRID.

**Validation Results:**

| Metric | Result |
|---|---:|
| GPS records processed | 336,000 |
| Valid geometries | 336,000 |
| Invalid geometries | 0 |
| Geometry type | ST_Point |
| Coordinate reference system | EPSG:4326 |
| Missing values in output CSV | 0 |

**Technologies Used:** Python, PySpark 4.1.1, Apache Sedona 1.9.1, Shapely, Pandas, Java 21.

**Output Files:**
- `data/processed/gps_with_geometry.csv`
- `src/spatial_analysis/process_spatial_data.py`
- `src/spatial_analysis/validate_spatial_data.py`

**Status:** Week 2 Day 2 Completed


### Day 3 – Spatial Joins and Store Proximity Analysis ✅

**Completed Tasks:**

- Implemented spatial joins using Apache Sedona.
- Loaded 336,000 customer GPS spatial records.
- Loaded geometries for 20 retail stores.
- Transformed coordinates from EPSG:4326 to EPSG:32643 (UTM Zone 43N).
- Applied a 500-metre spatial search radius around retail stores.
- Matched customer GPS points with nearby retail stores.
- Calculated customer-to-store distances in metres.
- Generated store-level customer proximity statistics.
- Validated spatial join results and exported CSV files.

**Validation Results:**

| Metric | Result |
|---|---:|
| GPS records loaded | 336,000 |
| Retail stores loaded | 20 |
| Matching GPS-store pairs | 223,334 |
| Unique GPS events matched | 156,592 |
| Unique customers | 1,000 |
| Unique stores represented | 20 |
| Missing values | 0 |
| Records beyond 500 metres | 0 |

**Key Findings:**

- Retail Store 4 recorded the highest number of GPS matches (15,042).
- Retail Store 18 and Retail Store 8 each had 404 unique customers.
- Retail Store 16 had the lowest average customer distance (228.91 metres).

**Output Files:**
- `src/spatial_analysis/perform_spatial_join.py`
- `data/processed/customer_store_spatial_join.csv`
- `data/processed/store_spatial_summary.csv`

**Technologies Used:** Python, PySpark 4.1.1, Apache Sedona 1.9.1, Pandas, Java 21.

**Note:** GPS-store matches indicate proximity within 500 metres, not confirmed physical store visits.

**Status:** Week 2 Day 3 Completed




### Day 4 – Retail Catchment Area Analysis ✅

**Completed Tasks:**

- Implemented retail catchment area analysis using Apache Sedona.
- Created 250-metre primary catchment buffers around 20 retail stores.
- Created 500-metre secondary catchment buffers around 20 retail stores.
- Transformed geographical coordinates from EPSG:4326 to EPSG:32643 (UTM Zone 43N).
- Identified GPS points falling inside retail store catchment areas.
- Calculated customer-to-store distances in metres.
- Analysed customer proximity across both catchment zones.
- Generated store-level catchment statistics.
- Validated the output datasets.

**Validation Results:**

| Metric | Result |
|---|---:|
| GPS records processed | 336,000 |
| Retail stores analysed | 20 |
| Primary catchment radius | 250 metres |
| Secondary catchment radius | 500 metres |
| Primary catchment matches | 89,878 |
| Secondary catchment matches | 222,543 |
| Total matching pairs | 312,421 |
| Store-level summary records | 40 |
| Missing values | 0 |

**Key Findings:**

- Retail Store 17 recorded the highest primary catchment matches (7,019).
- Retail Store 19 had the highest number of unique customers in the primary catchment (346).
- Retail Store 4 recorded the highest secondary catchment matches (15,020).
- Retail Store 18 and Retail Store 8 each had 404 unique customers in the secondary catchment.

**Output Files:**
- `src/spatial_analysis/analyze_retail_catchments.py`
- `data/processed/retail_catchment_details.csv`
- `data/processed/retail_catchment_summary.csv`

**Technologies Used:** Python, PySpark 4.1.1, Apache Sedona 1.9.1, Pandas, Java 21.

**Note:** Catchment results represent simulated GPS proximity within defined buffer distances. They do not confirm actual physical store visits.

**Status:** Week 2 Day 4 Completed



## Week 2 – Day 5: Customer Footfall Analysis

### Objective
Estimate potential customer visits and dwell time near retail stores using GPS mobility observations and Apache Sedona spatial analysis.

### Methodology
1. Loaded GPS-store spatial join records.
2. Selected the nearest store for each GPS event.
3. Applied a 50-metre proximity threshold.
4. Grouped consecutive observations using customer ID, store ID and 15-minute time intervals.
5. Identified potential visits using at least two consecutive observations.
6. Estimated observed dwell time using the number of consecutive observations.
7. Classified visits into normal-duration (15–120 minutes) and extended-duration (more than 120 minutes) categories.
8. Generated store-level, hourly and daily footfall summaries.

### Results

| Metric | Result |
|---|---:|
| Spatial join records | 223,334 |
| Unique GPS events | 156,592 |
| Observations within 50 metres | 43,507 |
| Potential visits | 7,080 |
| Unique customers | 1,000 |
| Unique stores | 20 |
| Average observed dwell time | 76.84 minutes |
| Normal-duration visits | 7,015 |
| Extended-duration visits | 65 |

### Key Findings
- STORE_019 recorded the highest number of potential visits (602).
- 11 AM was the busiest potential visit starting hour, with 3,073 visits.
- 27 November recorded the highest daily potential footfall, with 1,016 visits.
- 65 potential visits exceeded 120 minutes and were retained for further review.

### Validation

| Output file | Records | Missing values |
|---|---:|---:|
| customer_potential_visits.csv | 7,080 | 0 |
| store_footfall_summary.csv | 20 | 0 |
| hourly_footfall_summary.csv | 11 | 0 |
| daily_footfall_summary.csv | 7 | 0 |

All four output files were generated successfully and passed the missing-value validation.

### Output Files
- `data/processed/customer_potential_visits.csv`
- `data/processed/store_footfall_summary.csv`
- `data/processed/hourly_footfall_summary.csv`
- `data/processed/daily_footfall_summary.csv`

### Limitations
- GPS proximity does not confirm an actual physical store visit.
- The 50-metre threshold is an analytical assumption.
- Dwell time is estimated from 15-minute GPS observations.
- Extended-duration observations may reflect limitations in synthetic movement data.

### Conclusion
Customer footfall analysis successfully generated potential visit records and store-level, hourly and daily summaries for 1,000 simulated customers across 20 retail stores.







############## Week 1 – Project Progress###################

Successfully completed the initial data pipeline for GeoPulse.

### Completed Work
- Generated synthetic GPS data for 1,000 customers across 7 days.
- Simulated customer movements and retail store visits.
- Cleaned and validated 336,000 GPS records using Python and Pandas.
- Created the Snowflake database and required tables.
- Uploaded and verified 336,000 GPS records and 20 retail store records.

### Technology Used
Python | Pandas | Snowflake | SQL | Git | GitHub

### Upcoming Work – Week 2
- PySpark and Apache Sedona setup.
- Spatial data processing.
- Spatial joins.
- Retail catchment area analysis.

**Status:** Week 1 Completed | Week 2 Upcoming

*Note: All GPS data is synthetically generated for this project.*
## Author
Developed as part of the Infotact Solutions Data Analytics Internship.