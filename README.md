GeoPulse: Hyper-Local Retail Mobility Analytics
GeoPulse is a data analytics prototype that uses synthetic GPS mobility data to study hyper-local retail movement patterns. It demonstrates a workflow for generating and preparing location data, storing geographic records in Snowflake, performing spatial analysis with PySpark and Apache Sedona, and producing store-level hourly visitor summaries with dbt.

The project explores how location-based analytics can help understand retail proximity, potential footfall, dwell-time patterns and store catchment areas.
Data and interpretation notice: The customer mobility and store datasets in this repository are synthetic. Proximity matches and inferred potential visits are analytical estimates; they do not confirm that a person entered a store or made a purchase. Results are prototype outputs, not real-world retail measurements.

Table of Contents
- Project Objectives
- Implemented Features
- Technology Stack
- Dataset Overview
- System Workflow
- Repository Structure
- Implementation Results
- Environment and Setup
- Running the Project
- dbt Models and Tests
- Documentation
- Limitations
- Future Enhancements
- Project Status
- Acknowledgement
Project Objectives
- Generate synthetic GPS mobility data for simulated customers.
- Clean, preprocess and validate location records.
- Store GPS and retail-store data in Snowflake.
- Create and validate geographic point geometries.
- Analyze GPS proximity to retail stores.
- Generate 250-metre and 500-metre retail catchment summaries.
- Estimate potential customer visits and dwell time.
- Aggregate store-level visitor counts by date and hour.
- Test the local spatial-processing workflow with larger synthetic datasets.
- Maintain reproducible source code and technical documentation.
Implemented Features
1. Synthetic GPS Data Generation
- Generated mobility observations for 1,000 simulated customers.
- Generated 20 simulated retail stores.
- Covered a seven-day observation period.
- Generated 336,000 GPS observations at 15-minute intervals.
- Exported GPS and store datasets as CSV files.
2. Data Cleaning and Validation
- Parsed and standardized timestamps.
- Checked required fields and coordinate ranges.
- Checked duplicate event identifiers and missing values.
- Produced a cleaned GPS dataset for downstream processing.
3. Snowflake Data Storage
- Created the GEOPULSE_DB database and RETAIL_ANALYTICS schema.
- Loaded GPS observations into GPS_MOBILITY.
- Loaded store information into RETAIL_STORES.
- Added a native Snowflake GEOGRAPHY point for each GPS observation using ST_MAKEPOINT(LONGITUDE, LATITUDE).
- Verified uploaded row counts and geographic values.
4. Spatial Processing with PySpark and Apache Sedona
- Created point geometries from GPS coordinates.
- Assigned geographic reference system EPSG:4326.
- Validated point geometries.
- Used EPSG:32643 (UTM Zone 43N) for metre-based spatial distance analysis.
- Matched GPS observations with nearby retail stores using a 500-metre proximity threshold.
5. Retail Catchment Analysis
- Generated 250-metre and 500-metre store catchment buffers.
- Calculated GPS-to-store matching summaries for each radius.
- Exported detailed and store-level catchment results.
6. Potential Customer Footfall Analysis
- Applied a 50-metre nearest-store proximity threshold.
- Grouped consecutive observations for the same customer and store.
- Required at least two consecutive 15-minute observations to infer a potential visit.
- Estimated dwell time from the number of consecutive observations.
- Generated store-level, hourly and daily summaries.
7. Snowflake Transformations with dbt
- Configured Snowflake source tables in dbt.
- Created GPS and retail-store staging models.
- Built a store-hour visitor mart using a 500-metre geographic distance condition.
- Added data-quality tests for key fields.
8. Local Scalability Benchmark
- Tested the Spark/Sedona workflow using synthetic planar point data.
- Completed a benchmark run with one million GPS records in local Spark execution mode.
- Saved benchmark results in reports/scalability/benchmark_results.csv.
Technology Stack
Area	Technologies
Programming	Python
Data preparation	Pandas, NumPy
Cloud data warehouse	Snowflake
Distributed processing framework	Apache Spark / PySpark
Spatial analytics	Apache Sedona
Geometry support	Shapely
Data transformation and testing	dbt Core, dbt-snowflake
Development environment	Visual Studio Code
Version control	Git, GitHub


Tested environment versions
Component	Version
Python for Spark workers	3.11.8
PySpark / Apache Spark	4.1.1
Apache Sedona	1.9.1
Java	JDK 21.0.13
Shapely	2.2.0
dbt Core	1.12.8
dbt-snowflake	1.12.6


The Spark worker process was configured to use a separate Python 3.11 virtual environment in the development setup.
Dataset Overview
GPS Mobility Dataset
Column	Description
event_id	Unique GPS observation identifier
customer_id	Simulated customer identifier
timestamp	GPS observation timestamp
latitude	Latitude coordinate
longitude	Longitude coordinate
accuracy_m	Simulated GPS accuracy in metres
LOCATION	Snowflake GEOGRAPHY point created from longitude and latitude


Retail Store Dataset
Column	Description
store_id	Unique store identifier
store_name	Store name
store_category	Retail category
latitude	Store latitude
longitude	Store longitude


Dataset Size
Parameter	Value
Simulated customers	1,000
Retail stores	20
Observation period	7 days
Sampling interval	15 minutes
GPS observations	336,000


System Workflow
Synthetic GPS and Store Data
             |
             v
     Python Data Generation
             |
             v
   Cleaning and Validation
             |
       +-----+----------------------+
       |                            |
       v                            v
 Snowflake Loading           PySpark / Sedona
       |                            |
       v                            v
 GPS_MOBILITY +             Point Geometry Creation
 RETAIL_STORES                       |
       |                            v
       |                     Geometry Validation
       |                            |
       |                            v
       |                     Project to UTM 43N
       |                            |
       |                +-----------+-----------+
       |                |           |           |
       |                v           v           v
       |            Proximity   Catchment   Potential Visit
       |              Join      Analysis      Analysis
       |                |           |           |
       |                +-----------+-----------+
       |                            |
       |                      CSV Analysis Outputs
       |
       v
    dbt Sources
       |
       v
   Staging Models
       |
       v
 Store-Hour Visitor Mart
       |
       v
 Snowflake Analytics Views
Repository Structure
GeoPulse-Retail-Mobility-Analytics/
│
├── data/
│   ├── raw/                         # Generated raw datasets (local)
│   └── processed/                   # Cleaned and analysis outputs (local)
│
├── docs/
│   ├── WEEK_1_REPORT.md
│   ├── WEEK_2_REPORT.md
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── DATA_DICTIONARY.md
│   └── RESULTS_AND_ANALYSIS.md
│
├── geopulse_dbt/
│   ├── models/
│   │   ├── staging/
│   │   │   ├── sources.yml
│   │   │   ├── schema.yml
│   │   │   ├── stg_gps_mobility.sql
│   │   │   └── stg_retail_stores.sql
│   │   └── marts/
│   │       └── store_hourly_visitors.sql
│   └── dbt_project.yml
│
├── reports/
│   └── scalability/
│       └── benchmark_results.csv
│
├── src/
│   ├── data_generation/
│   │   └── generate_gps_data.py
│   ├── preprocessing/
│   │   └── clean_gps_data.py
│   ├── database/
│   │   └── load_data_to_snowflake.py
│   └── spatial_analysis/
│       ├── process_spatial_data.py
│       ├── validate_spatial_data.py
│       ├── perform_spatial_join.py
│       ├── analyze_retail_catchments.py
│       ├── analyze_customer_footfall.py
│       └── scalability_benchmark.py
│
├── .gitignore
└── README.md
Generated data files, local virtual environments, credentials and machine-specific files are excluded from version control where configured. The exact contents of generated output directories may vary by run.
Implementation Results
Data Loading and Geometry Validation
Metric	Result
GPS records generated	336,000
GPS records loaded into Snowflake	336,000
Valid Snowflake GEOGRAPHY values	336,000
Null geographic values	0
Retail store records loaded	20
Valid Sedona point geometries	336,000
Invalid Sedona geometries	0


GPS-to-Store Spatial Matching
Metric	Result
GPS-to-store matching pairs within 500m	223,334
Unique GPS events represented in matches	156,592
Simulated customers	1,000
Retail stores	20


A GPS event may match more than one store if multiple stores are within the search radius. Matching pairs are not confirmed store visits.
Catchment Analysis
Catchment radius	Matching GPS-store pairs
250 metres	89,878
500 metres	222,543


The 500-metre count is cumulative and includes the 250-metre area; it is not an exclusive 250–500 metre ring.
Potential Footfall Analysis
Metric	Result
GPS observations within 50m	43,507
Potential visit records	7,080
Average estimated dwell time	76.84 minutes
Normal-duration potential visits	7,015
Extended potential visits (>120 minutes)	65


Selected findings from the synthetic dataset:
- STORE_019 recorded 602 potential visits.
- 11 AM was the busiest potential-visit start hour, with 3,073 records.
- 27 November had the highest daily potential-visit count, with 1,016 records.
dbt Validation
Check	Result
dbt compile	Successful
dbt data tests	6 passed
dbt build tasks	9 passed
Warnings	0
Errors	0
Models	3
Sources	2


Local Spark/Sedona Benchmark
GPS records	Stores	Spatial matches	Execution time	Processing rate
250,000	20	76,395	4.87 s	51,301.99 records/s
1,000,000	20	305,980	3.98 s	251,155.89 records/s


The benchmark ran using local Spark execution (local[2]) and synthetic planar coordinates. It is a local processing experiment, not a production distributed-cluster performance claim.
Environment and Setup
The following steps describe the development setup. Install compatible versions of Java, Python and the required Python packages for your environment. The tested versions are listed in the Technology Stack section.
1. Clone the repository
git clone https://github.com/pavanhm01/GeoPulse-Retail-Mobility-Analytics.git
cd GeoPulse-Retail-Mobility-Analytics
2. Create and activate a Python environment
Windows Command Prompt:
py -3.11 -m venv .venv311
.venv311\Scripts\activate
Install the packages required by the scripts. Use a project dependency file if one is provided in the repository; otherwise install the compatible dependencies used by the relevant workflow.
3. Configure Java and Spark
Install JDK 21 and confirm Java is available:
java -version
For the Spark workflow, configure the Spark Python worker and driver to use the same Python 3.11 environment. In the Windows Command Prompt session where Spark is run, set the appropriate paths for your machine:
set PYSPARK_PYTHON=C:\path\to\GeoPulse-Retail-Mobility-Analytics\.venv311\Scripts\python.exe
set PYSPARK_DRIVER_PYTHON=C:\path\to\GeoPulse-Retail-Mobility-Analytics\.venv311\Scripts\python.exe
Replace the example paths with the actual environment path on your computer.
4. Configure Snowflake access
Configure Snowflake connection details and authentication locally for the database loader. The dbt profile is normally stored in the user's local dbt configuration directory.

Required Snowflake objects for the current implementation:
- Database: GEOPULSE_DB
- Schema: RETAIL_ANALYTICS
- GPS table: GPS_MOBILITY
- Store table: RETAIL_STORES
Security: Never commit passwords, OAuth tokens, private keys, .env files or other secrets. Do not paste credentials into the README or source code.
5. Configure dbt
Ensure the local dbt profile contains the correct Snowflake connection settings. Then verify the connection:
dbt debug --project-dir geopulse_dbt
Running the Project
Run commands from the repository root after activating the correct environment and configuring the relevant dependencies and connections.
Data generation
python src/data_generation/generate_gps_data.py
Data cleaning
python src/preprocessing/clean_gps_data.py
Snowflake loading
python src/database/load_data_to_snowflake.py
Caution: Review the loader's target database, schema and table behaviour before running it. The implemented loading workflow can truncate and reload target tables.

Spatial processing and analysis
python src/spatial_analysis/process_spatial_data.py
python src/spatial_analysis/validate_spatial_data.py
python src/spatial_analysis/perform_spatial_join.py
python src/spatial_analysis/analyze_retail_catchments.py
python src/spatial_analysis/analyze_customer_footfall.py
Scalability benchmark
python src/spatial_analysis/scalability_benchmark.py
The benchmark is separate from the real-coordinate GPS analysis and uses synthetic planar coordinates for its processing test.
dbt commands
dbt debug --project-dir geopulse_dbt
dbt compile --project-dir geopulse_dbt
dbt test --project-dir geopulse_dbt
dbt build --project-dir geopulse_dbt
Run the commands in the environment where dbt and its Snowflake adapter are installed.
dbt Models and Tests
The dbt project currently contains three principal models:
Model	Purpose
stg_gps_mobility	Selects and filters GPS records and normalizes the GPS timestamp
stg_retail_stores	Selects valid store attributes and constructs store geography points
store_hourly_visitors	Matches GPS and store points within 500 metres and aggregates distinct customers by store, date and hour


The staging models use the Snowflake source tables GPS_MOBILITY and RETAIL_STORES.

The configured tests check non-null and uniqueness conditions for important identifiers and timestamps.
Documentation
The docs/ directory contains the detailed project documentation:
Document	Description
WEEK_1_REPORT.md	Synthetic data generation, preprocessing and Snowflake loading
WEEK_2_REPORT.md	Spark/Sedona spatial analysis, catchments, footfall, dbt and benchmarking
SYSTEM_ARCHITECTURE.md	System components and end-to-end data flow
DATA_DICTIONARY.md	Source data fields and analytical output definitions
RESULTS_AND_ANALYSIS.md	Consolidated implementation results and interpretation


Limitations
- The datasets are synthetic and do not represent real customer movements.
- Simulated trajectories are simplified and are not actual road-network routes.
- GPS proximity to a store does not prove entry into the store or a purchase.
- The 50m, 250m and 500m distance thresholds are analytical assumptions.
- Dwell time is inferred from 15-minute observations and is approximate.
- A GPS observation may match multiple stores within the selected radius.
- Store-hour distinct visitor counts can count the same customer in different hours or stores.
- The 500m catchment count includes the 250m area.
- The benchmark uses local Spark execution and synthetic planar coordinates; it does not demonstrate production-cluster capacity.
- The current dbt mart calculates 500m proximity directly from Snowflake geography points. The Sedona catchment outputs are produced by a separate spatial-analysis workflow.
Future Enhancements
The following items are potential next phases and are not claimed as completed in the current implementation:
- Retail cannibalization analysis between stores.
- Interactive geospatial visualization using React and Kepler.gl.
- H3-based spatial aggregation and animated footfall visualization.
- Scheduled daily processing and reporting with Apache Airflow.
- Additional performance testing on a distributed Spark environment.
- Evaluation with appropriately governed real-world or externally validated datasets, if available and authorized.
Project Status
Completed implementation: Week 1 data generation, preprocessing and Snowflake loading; Week 2 spatial processing, catchment and potential-footfall analysis, Snowflake/dbt transformations, and a local one-million-record Spark/Sedona benchmark.

Further visualization, orchestration and advanced retail analytics are future enhancements unless separately implemented and validated.
Acknowledgement
Developed as part of the Infotact Solutions Data Analytics Internship.

Project: GeoPulse – Hyper-Local Retail Mobility Analytics