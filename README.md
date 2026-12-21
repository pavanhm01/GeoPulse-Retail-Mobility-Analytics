GeoPulse – Hyper-Local Retail Mobility Analytics
<p align="center">
  <strong>Location Intelligence for Retail Mobility, Catchment Analysis and Store Competition</strong>
</p>GeoPulse is an academic retail mobility analytics platform that uses simulated customer GPS observations and synthetic retail store locations to study customer movement, store proximity, retail catchment areas, potential footfall, and customer overlap between stores.

The project brings together data engineering, cloud data warehousing, distributed spatial processing, analytical transformations, workflow automation, REST APIs, and an interactive dashboard.

Core technologies: Python, Snowflake, PySpark, Apache Sedona, dbt, Apache Airflow, FastAPI, React, Deck.gl, and MapLibre GL.
Data notice: The customer mobility and retail store datasets used in this project are synthetic. GPS proximity and inferred visits are analytical estimates; they do not prove that a customer entered a store or made a purchase. Cannibalization scores indicate customer overlap, not confirmed revenue loss.

Table of Contents
1. Project Overview
2. Project Objectives
3. Key Features
4. Technology Stack
5. Dataset Overview
6. System Architecture
7. Implementation Progress – Weeks 1 to 4
8. Spatial Analysis Results
9. Store Cannibalization Analysis
10. Airflow Workflow Automation
11. dbt Transformations
12. FastAPI Backend
13. React Analytics Dashboard
14. Repository Structure
15. Installation and Setup
16. Running the Project
17. Database Configuration
18. Project Documentation
19. Data Limitations
20. Future Enhancements
21. Project Status
22. Acknowledgements
1. Project Overview
Retail businesses can benefit from understanding where customers move, which stores are located near customer activity, how customers move between retail locations, and whether nearby stores attract overlapping customer groups.

GeoPulse explores these questions using synthetic GPS mobility data and retail store information. It combines data processing, spatial analysis, analytical models, APIs, and dashboard visualizations.

The platform supports the following workflow:
- Generates synthetic GPS mobility records for simulated customers.
- Cleans and validates the generated location data.
- Stores source datasets in Snowflake.
- Processes geographic data using PySpark and Apache Sedona.
- Calculates proximity-based retail catchment areas.
- Estimates potential customer footfall and dwell time.
- Analyzes customer movement and store-to-store transitions.
- Compares customer groups across store pairs.
- Calculates customer-overlap and cannibalization risk indicators.
- Builds analytical models using dbt.
- Orchestrates selected pipeline tasks using Apache Airflow.
- Exposes analytical summaries through FastAPI.
- Presents results in an interactive React dashboard.
The project is a working academic prototype. Some components are integrated through APIs, while other workflows, including Snowflake loading and spatial processing, are run separately.
2. Project Objectives
- Build a retail mobility analytics pipeline using synthetic data.
- Generate simulated customer movement patterns.
- Clean and validate GPS observations.
- Analyze customer proximity to retail stores.
- Identify primary and secondary retail catchment areas.
- Estimate potential footfall and dwell time from GPS observations.
- Analyze customer movement between retail locations.
- Identify stores with overlapping customer groups.
- Create analytical transformations and data-quality checks.
- Automate selected data-processing tasks.
- Develop an interactive dashboard for exploring analytical results.
- Demonstrate the use of distributed spatial processing technologies.
3. Key Features
Data Engineering
- Synthetic GPS data generation.
- Data preprocessing and validation.
- Snowflake data storage.
- Separate scripts for data loading and spatial processing.
- Automated data generation, cleaning, and dbt execution through an Airflow DAG.
Spatial Analytics
- GPS and retail store geometry creation.
- Geographic coordinate validation.
- GPS-to-store proximity analysis.
- Primary 250-metre and secondary 250–500-metre catchment analysis.
- Potential customer footfall estimation.
- Customer movement and store transition analysis.
- Store-level catchment summaries.
Retail Intelligence
- Customer mobility summaries.
- Store-category comparisons.
- Shared-customer analysis across store pairs.
- Jaccard similarity and customer-overlap metrics.
- High, Medium, and Low cannibalization risk classification.
- Store-level catchment and risk information.
Interactive Dashboard
- Retail mobility overview.
- Customer mobility analytics.
- Store intelligence.
- Store cannibalization analysis.
- Analytical insights.
- Interactive geospatial map.
- Store selection and catchment statistics.
- Map layers for store locations, sampled GPS points, and catchment zones.
4. Technology Stack
Category	Technology
Programming Language	Python
Data Processing	Pandas, NumPy
Distributed Processing	Apache Spark, PySpark
Spatial Analytics	Apache Sedona
Geometry Processing	Shapely
Cloud Data Warehouse	Snowflake
Data Transformation	dbt Core, dbt-snowflake
Workflow Automation	Apache Airflow
Backend API	FastAPI
Frontend	React
Frontend Build Tool	Vite
Geospatial Visualization	Deck.gl, MapLibre GL
Charts	Recharts
CSV Processing	PapaParse
Version Control	Git and GitHub
Development Environment	Visual Studio Code
Operating Environment	Windows and WSL Ubuntu
Tested Development Environment
The following versions were used in the project environment. Versions may differ between individual components and local environments.
Component	Version
Python (Airflow environment)	3.12.12
Java	JDK 21
PySpark	4.1.1
Apache Sedona	1.9.1
Apache Airflow	3.4.1
dbt Core	1.13.0-b1
dbt-snowflake	1.12.6
Snowflake Connector	5.4.0
React	19.3.1
Vite	8.4.2
5. Dataset Overview
GeoPulse uses synthetic customer mobility and retail store datasets.
GPS Mobility Dataset
Field	Description
event_id	Unique GPS observation identifier
customer_id	Simulated customer identifier
timestamp	GPS observation timestamp
latitude	GPS latitude
longitude	GPS longitude
accuracy_m	Simulated GPS accuracy
geometry_wkt	Spatial geometry representation used in spatial processing
Retail Store Dataset
Field	Description
store_id	Unique store identifier
store_name	Synthetic retail store name
store_category	Retail category
latitude	Store latitude
longitude	Store longitude
geometry	Store point geometry used in spatial processing
Dataset Statistics
Parameter	Value
Simulated customers	1,000
Retail stores	20
Observation period	7 days
Sampling interval	15 minutes
GPS observations	336,000
Store categories	5
The generated GPS dataset contains 336 observations per simulated customer over the seven-day observation period.
6. System Architecture
The project combines source data generation, data preparation, warehouse storage, spatial processing, analytical transformations, APIs, and dashboard visualization.
                 SYNTHETIC DATA GENERATION
                           |
                           v
                    DATA PREPROCESSING
                           |
                           v
                   SNOWFLAKE DATA STORAGE
                           |
                +----------+-----------+
                |                      |
                v                      v
          PYSPARK / SEDONA             DBT
                |                      |
                v                      v
          SPATIAL ANALYSIS       DATA TRANSFORMATIONS
                |                      |
                +----------+-----------+
                           |
                           v
                    ANALYTICAL OUTPUTS
                           |
                           v
                         FASTAPI
                           |
                           v
                    REACT DASHBOARD
                           |
                           v
                 RETAIL ANALYTICS
                  AND VISUALIZATION

             APACHE AIRFLOW ORCHESTRATES
        DATA GENERATION -> CLEANING -> DBT
Workflow scope: The current Airflow DAG automates data generation, data cleaning, and dbt execution. It does not automatically load newly generated CSV files into Snowflake, and it does not orchestrate the separate PySpark/Sedona spatial-analysis scripts.
7. Implementation Progress – Weeks 1 to 4
Week 1 – Data Generation and Preparation
Completed work
- Created the initial GeoPulse project structure.
- Developed a Python-based GPS data generator.
- Generated 1,000 synthetic customers and 20 synthetic retail stores.
- Simulated seven days of customer movement at 15-minute intervals.
- Generated 336,000 GPS observations.
- Created CSV datasets for GPS mobility and retail stores.
- Implemented data cleaning using Pandas.
- Validated timestamps, coordinates, missing values, and duplicate identifiers.
- Prepared datasets for downstream processing.
Week 2 – Spatial Processing and Data Warehouse
Completed work
- Configured Java and PySpark.
- Integrated Apache Sedona for spatial processing.
- Created GPS and retail store geometries.
- Validated geographic point data.
- Used EPSG:32643 (UTM Zone 43N) for metre-based spatial distance calculations.
- Implemented GPS-to-store spatial matching.
- Developed retail catchment analysis.
- Implemented potential customer footfall estimation.
- Integrated Snowflake as the analytical data warehouse.
- Created dbt staging and mart models.
- Implemented dbt data-quality tests.
- Conducted a local Spark/Sedona scalability benchmark.
Week 3 – Customer Movement and Retail Intelligence
Completed work
Customer Movement Analysis
- Analyzed customer movement between retail locations.
- Identified directed store-to-store transitions.
- Calculated movement record counts.
- Analyzed customer overlap between retail locations.
- Generated customer and store movement summaries.
- Created movement validation reports.
Store Cannibalization Analysis
- Compared customer groups across store pairs.
- Calculated common customers.
- Calculated Jaccard similarity.
- Evaluated customer-overlap percentages.
- Generated cannibalization risk scores.
- Classified store pairs into High, Medium, and Low risk.
- Generated detailed CSV outputs and an analytical report.
Store Cannibalization Results
Risk Category	Store Pairs
High	8
Medium	23
Low	159
Total	190
The highest-ranked pair was STORE_014 and STORE_017, with 139 common customers and a Jaccard similarity score of approximately 49.29%.

These results indicate potential customer overlap. They do not establish actual sales cannibalization.
Week 4 – Dashboard Integration and Workflow Automation
Completed work
Snowflake, dbt, and Dashboard Integration
- Connected dbt analytical models with the FastAPI backend.
- Developed REST API endpoints for customer and store-category information.
- Integrated API responses into the React dashboard.
- Added dashboard sections for Overview, Customer Mobility, Store Intelligence, Cannibalization, Insights, and Geospatial Map.
- Verified that the dashboard could retrieve analytical information.
Apache Airflow Automation
- Configured WSL Ubuntu for the Airflow development environment.
- Installed and configured Apache Airflow.
- Created the geopulse_pipeline DAG.
- Implemented three sequential tasks:
Task	Description
generate_gps_data	Generates synthetic GPS and store datasets
clean_gps_data	Cleans and validates GPS data
run_dbt_models	Executes dbt transformations
- Configured Python subprocess execution.
- Connected the DAG to the existing project directories.
- Successfully triggered and executed the DAG.
- Verified that all three tasks completed successfully.
Airflow workflow
Generate GPS Data
       |
       v
  Clean GPS Data
       |
       v
 Execute dbt Models
       |
       v
 Pipeline Completed
The current DAG does not automatically load newly generated CSV files into Snowflake.
Advanced Spatial Analysis and Dashboard
- Implemented spatial catchment processing using PySpark and Apache Sedona.
- Projected geographic coordinates to UTM Zone 43N.
- Analyzed GPS observations against 20 retail stores.
- Generated primary catchment results using a 250-metre radius.
- Generated secondary catchment results using the exclusive 250–500-metre band.
- Exported detailed GPS-to-store matches.
- Generated store-level catchment summaries.
- Integrated Deck.gl with React.
- Integrated MapLibre GL for map rendering.
- Displayed retail store locations and sampled customer GPS points.
- Added 250-metre and 500-metre catchment visualizations.
- Implemented interactive map layers and store selection.
- Connected store-level catchment statistics and cannibalization risk summaries.
Catchment Analysis Results
Metric	Result
GPS records processed	336,000
Retail stores analyzed	20
Total GPS-store catchment matches	223,334
Primary catchment matches (within 250 m)	90,153
Secondary catchment matches (250–500 m)	133,181
Unique GPS events matched	156,592
Unique customers represented	1,000
Missing values in reported result	0
The primary and secondary counts represent the two distance bands. A GPS event can be matched to more than one nearby store, so the total number of GPS-store matches can be greater than the number of unique matched GPS events.
Production Build and API Validation
- The React/Vite production build completed successfully.
- Python syntax compilation for the FastAPI backend completed successfully.
- The following local API endpoints returned HTTP 200 during testing:
  - GET /
  - GET /api/health
  - GET /api/customers
  - GET /api/store-categories
- The health endpoint confirmed a connection to the configured Snowflake database, GEOPULSE_DB.
- The customer endpoint returned customer mobility summary records.
- The store-category endpoint returned five store categories.
The production frontend build reported a large JavaScript bundle warning. The build nevertheless completed successfully; bundle optimization remains a possible improvement.
8. Spatial Analysis Results
The spatial analysis workflow processes GPS coordinates and retail store locations to estimate proximity-based relationships.
Catchment Zones
Zone	Distance	Purpose
Primary	0–250 metres	Nearby customer activity
Secondary	250–500 metres	Wider surrounding customer activity
Generated Spatial Outputs
The spatial workflow generates files such as:
data/processed/
├── gps_with_geometry.csv
├── stores_with_geometry.csv
├── retail_catchment_details.csv
└── retail_catchment_summary.csv
The detailed catchment output contains GPS events matched to stores, customer identifiers, timestamps, distances, and catchment classifications.

The summary output contains store-level match counts, unique customer counts, and distance statistics.

The dashboard uses spatial output files for map layers and catchment summaries. GPS points are sampled for visualization to keep the map usable; the displayed GPS points are not the complete 336,000-record dataset.
9. Store Cannibalization Analysis
GeoPulse evaluates potential competition between retail locations by comparing their customer groups.
Analytical Metrics
- Customers associated with each store.
- Common customers between store pairs.
- Customer-overlap percentage.
- Jaccard similarity.
- Movement record counts.
- Risk scores and risk classifications.
Risk Classification
Category	Interpretation
High	Stronger customer overlap
Medium	Moderate customer overlap
Low	Lower customer overlap
Results
Risk Category	Store Pairs
High	8
Medium	23
Low	159
Total	190
The highest-ranked pair is STORE_014 and STORE_017, with 139 common customers and approximately 49.29% Jaccard similarity.
Generated Reports
reports/week_3/
├── store_cannibalization_analysis.csv
├── store_cannibalization_summary.csv
├── store_cannibalization_report.md
├── customer_movement_summary.csv
├── customer_movement_transitions.csv
├── customer_store_overlap.csv
└── movement_validation_results.csv
Cannibalization risk is a screening indicator based on customer overlap. Sales, revenue, and transaction data would be required to assess actual revenue cannibalization.
10. Airflow Workflow Automation
Apache Airflow is used to orchestrate the current data generation and transformation workflow.
DAG Information
Parameter	Value
DAG ID	geopulse_pipeline
Orchestration	Apache Airflow
Number of tasks	3
Execution type	Sequential
Scheduling	Manual trigger
Current Tasks
1. generate_gps_data – generates synthetic GPS and store data.
2. clean_gps_data – cleans and validates GPS data.
3. run_dbt_models – executes dbt transformations against the configured Snowflake data.
The DAG uses Python operators and subprocess execution to run existing project scripts.

Important workflow limitation: The current DAG does not automatically load newly generated CSV files into Snowflake. Snowflake loading is a separate process. The data loader should be reviewed before use because its current implementation can truncate and reload target tables.
11. dbt Transformations
dbt is used to transform Snowflake source data into analytical models.
Principal Models
Model	Purpose
stg_gps_mobility	Prepares and validates GPS mobility records
stg_retail_stores	Prepares retail store attributes and geographic points
customer_mobility_summary	Summarizes customer mobility
store_category_summary	Aggregates analytical results by store category
store_hourly_visitors	Calculates store-level hourly visitor summaries
Additional development or testing models may exist in the dbt project.
dbt Capabilities
- Snowflake source configuration.
- Staging transformations.
- Analytical marts.
- Geographic proximity calculations.
- Schema tests.
- Model documentation.
- Data validation.
The latest recorded dbt test run completed with six tests and no warnings or errors. The project also contains additional development models and views.
12. FastAPI Backend
FastAPI provides the backend API layer used by the React dashboard.
API Endpoints
Method	Endpoint	Purpose	Local test result
GET	/	API status information	HTTP 200
GET	/api/health	Checks API and Snowflake connectivity	HTTP 200
GET	/api/customers	Retrieves customer mobility summaries	HTTP 200
GET	/api/store-categories	Retrieves store-category summaries	HTTP 200
Verified Snowflake Connection
The /api/health endpoint returned a successful connection using the following configured Snowflake objects:
Setting	Verified value
Database	GEOPULSE_DB
Schema	RETAIL_ANALYTICS
Warehouse	COMPUTE_WH
Run the Backend on Windows
From the repository root, activate the project's Python virtual environment if it is not already active. Then run:
python -m uvicorn backend.main:app --reload
If running from inside the backend directory instead, use:
python -m uvicorn main:app --reload
Local API:
http://127.0.0.1:8000
Interactive API documentation:
http://127.0.0.1:8000/docs
Keep the backend terminal running while using the dashboard.
13. React Analytics Dashboard
The React dashboard provides an interactive interface for exploring retail mobility and spatial analysis results.
Dashboard Sections
1. Overview

Displays consolidated retail mobility statistics and analytical summaries.

2. Customer Mobility

Displays customer movement patterns, mobility summaries, and store transitions.

3. Store Intelligence

Provides store-level comparisons and retail category information.

4. Cannibalization

Displays store-pair risk assessments, shared customers, similarity scores, and risk classifications.

5. Insights

Presents key analytical findings and project methodology.

6. Geospatial Map

Provides an interactive spatial interface with:
- Retail store markers.
- Sampled GPS observations.
- Primary 250-metre catchment zones.
- Secondary 500-metre catchment zones.
- Interactive map controls.
- Store selection.
- Store-level catchment statistics.
- Cannibalization risk information.
Run the Frontend
Open a separate terminal from the repository root:
cd dashboard\frontend
npm install
npm run dev
Local dashboard:
http://localhost:5173
Create a Production Build
From the dashboard/frontend directory:
npm run build
The production build was tested successfully. Vite displayed a bundle-size warning, which does not mean the build failed.
14. Repository Structure
The following is a representative structure of the main project components. Generated datasets, local environments, and machine-specific files may be excluded from Git.
GeoPulse-Retail-Mobility-Analytics/
│
├── airflow/
│   ├── dags/
│   │   └── geopulse_pipeline.py
│   └── README.md
│
├── backend/
│   └── main.py
│
├── dashboard/
│   └── frontend/
│       ├── public/
│       │   └── data/
│       │       ├── gps_with_geometry.csv
│       │       ├── stores_with_geometry.csv
│       │       ├── retail_catchment_details.csv
│       │       ├── retail_catchment_summary.csv
│       │       ├── store_cannibalization_analysis.csv
│       │       └── store_cannibalization_summary.csv
│       │
│       └── src/
│           ├── App.jsx
│           ├── SpatialAnalytics.jsx
│           ├── App.css
│           ├── index.css
│           └── main.jsx
│
├── data/
│   ├── raw/
│   └── processed/
│
├── dbt_project/
│   └── geopulse_transform/
│       ├── models/
│       │   ├── staging/
│       │   └── marts/
│       └── dbt_project.yml
│
├── docs/
│   ├── DATA_DICTIONARY.md
│   ├── RESULTS_AND_ANALYSIS.md
│   ├── SYSTEM_ARCHITECTURE.md
│   ├── WEEK_1_REPORT.md
│   ├── WEEK_2_REPORT.md
│   ├── WEEK_3_DAY_1_REPORT.md
│   └── WEEK_3_DAY_2_REPORT.md
│
├── reports/
│   ├── scalability/
│   └── week_3/
│
├── src/
│   ├── data_generation/
│   ├── preprocessing/
│   ├── database/
│   └── spatial_analysis/
│       ├── analyze_customer_footfall.py
│       ├── analyze_customer_movement.py
│       ├── analyze_retail_catchments.py
│       ├── analyze_store_cannibalization.py
│       ├── calculate_store_distances.py
│       ├── create_store_points.py
│       ├── perform_spatial_join.py
│       ├── process_spatial_data.py
│       └── validate_spatial_data.py
│
├── .gitignore
└── README.md
15. Installation and Setup
Prerequisites
Install or configure the tools required for the workflow you want to run:
- Python
- Java JDK 21
- Apache Spark / PySpark
- Apache Sedona
- Snowflake account and access
- dbt Core and Snowflake adapter
- Node.js and npm
- Git
- WSL Ubuntu for the tested Airflow environment
Clone the Repository
git clone https://github.com/pavanhm01/GeoPulse-Retail-Mobility-Analytics.git
cd GeoPulse-Retail-Mobility-Analytics
Configure a Python Environment
Create a virtual environment:
python -m venv .venv
Activate it on Windows:
.venv\Scripts\activate
Activate it on Ubuntu:
source .venv/bin/activate
Install the compatible dependencies required by the workflow. Use the project's dependency files, where provided, rather than assuming that every component uses the same Python environment.
Configure Snowflake
The project uses the following Snowflake objects:
Database: GEOPULSE_DB
Schema: RETAIL_ANALYTICS
GPS table: GPS_MOBILITY
Store table: RETAIL_STORES
Warehouse: COMPUTE_WH
Configure Snowflake connection details locally. Do not commit passwords, private keys, access tokens, .env files, or other credentials to Git.
Configure dbt
Configure the Snowflake connection in the local dbt profile. Keep private credentials outside the repository.

Verify the connection:
dbt debug --project-dir dbt_project/geopulse_transform
16. Running the Project
Run commands from the repository root unless a command says otherwise.
Generate Synthetic Data
python src/data_generation/generate_gps_data.py
Clean GPS Data
python src/preprocessing/clean_gps_data.py
Load Data into Snowflake
python src/database/load_data_to_snowflake.py
Important: Review the loader before execution. Its current implementation can truncate and reload target Snowflake tables. Do not run it against data you need to preserve without checking the effects first.
Spatial Processing
python src/spatial_analysis/process_spatial_data.py
Validate Spatial Data
python src/spatial_analysis/validate_spatial_data.py
Perform Spatial Join
python src/spatial_analysis/perform_spatial_join.py
Analyze Retail Catchments
python src/spatial_analysis/analyze_retail_catchments.py
Analyze Customer Footfall
python src/spatial_analysis/analyze_customer_footfall.py
Analyze Store Cannibalization
python src/spatial_analysis/analyze_store_cannibalization.py
Run dbt Models and Tests
dbt debug --project-dir dbt_project/geopulse_transform
dbt run --project-dir dbt_project/geopulse_transform
dbt test --project-dir dbt_project/geopulse_transform
Run the Backend
From the repository root:
python -m uvicorn backend.main:app --reload
Run the Frontend
Open another terminal:
cd dashboard\frontend
npm run dev
Run Airflow
In WSL Ubuntu, activate the configured Airflow environment:
source ~/airflow_venv/bin/activate
Set the Airflow home directory:
export AIRFLOW_HOME="$HOME/airflow"
Start the Airflow API server:
airflow api-server
The project DAG is located at:
airflow/dags/geopulse_pipeline.py
The configured DAG automates GPS generation, cleaning, and dbt execution. It does not currently automate Snowflake ingestion or the separate spatial-analysis workflow.
17. Database Configuration
Snowflake is used as the cloud data warehouse for source and analytical data.
Main Database Structure
GEOPULSE_DB
     |
     v
RETAIL_ANALYTICS
     |
     +------------------+
     |                  |
     v                  v
 GPS_MOBILITY      RETAIL_STORES
     |                  |
     +---------+--------+
               |
               v
           dbt Models
               |
               v
       Analytical Results
The database stores source GPS mobility and retail store information. dbt uses configured source tables to create staging models and analytical summaries.

The API health check was tested successfully against GEOPULSE_DB, RETAIL_ANALYTICS, and COMPUTE_WH.
18. Project Documentation
The docs/ directory contains supporting technical documentation.
Document	Description
WEEK_1_REPORT.md	Data generation, cleaning, and Snowflake loading
WEEK_2_REPORT.md	Spatial processing, catchments, footfall, and dbt
WEEK_3_DAY_1_REPORT.md	Week 3 implementation report
WEEK_3_DAY_2_REPORT.md	Week 3 implementation report
SYSTEM_ARCHITECTURE.md	Overall system architecture
DATA_DICTIONARY.md	Dataset fields and definitions
RESULTS_AND_ANALYSIS.md	Analytical results and findings
Additional reports are available under reports/.
19. Data Limitations
- All customer and store mobility datasets are synthetic.
- Simulated journeys are not actual road-network routes.
- GPS proximity does not confirm a store visit.
- Potential footfall is an estimate based on the project's proximity and observation rules.
- Dwell time is inferred from 15-minute sampling intervals and should not be treated as an exact measurement.
- Catchment radius thresholds are analytical assumptions.
- A GPS observation can match multiple nearby stores.
- Cannibalization scores measure customer overlap, not actual revenue loss.
- Sales and transaction data are not currently included.
- Local Spark benchmark results do not represent production cluster performance.
- The current Airflow DAG does not automatically load newly generated data into Snowflake.
- Dashboard GPS points are sampled for visualization, while catchment statistics are derived from spatial-analysis outputs.
- Results depend on the synthetic data-generation assumptions and should not be interpreted as real-world retail behavior.
20. Future Enhancements
The following are proposed improvements and are not described as completed project features:
- Automate Snowflake ingestion within the Airflow workflow, with safe load and recovery behavior.
- Integrate spatial processing into a more complete orchestrated pipeline.
- Add H3-based geographic aggregation.
- Integrate authorized sales and transaction data to strengthen store-competition analysis.
- Develop more advanced customer segmentation.
- Add dashboard data exports and downloadable reports.
- Add pipeline monitoring, logging, and failure notifications.
- Optimize frontend bundle size and large-dataset visualization performance.
- Improve scalability testing with larger datasets and, where available, a distributed environment.
- Deploy the backend and dashboard to cloud infrastructure.
- Evaluate the approach using appropriately governed real-world datasets, where available and authorized.
21. Project Status
Current Development Status: Week 4 – Core Analytics, API Integration, Dashboard, and Workflow Automation
Development Area	Status
Synthetic data generation	Completed and tested
Data cleaning and validation	Completed
Snowflake integration	Implemented and API connectivity verified
PySpark spatial processing	Implemented
Apache Sedona catchment analysis	Implemented
Customer movement analysis	Implemented
Store cannibalization analysis	Implemented
dbt transformations	Implemented and tested
Airflow DAG automation	Executed successfully; three tasks passed
FastAPI backend	Implemented; four endpoints returned HTTP 200 in local testing
React analytics dashboard	Implemented
Interactive geospatial visualization	Integrated; production build successful
Fully automated Snowflake ingestion through Airflow	Future enhancement
Production cloud deployment	Future enhancement
GeoPulse is an academic and technical analytics prototype. Its main data-processing, analytical, API, dashboard, and workflow components have been implemented and tested. Fully automated end-to-end ingestion and production deployment remain future work.
22. Acknowledgements
Developed as part of the Infotact Solutions Data Analytics Internship.

Project Name: GeoPulse – Hyper-Local Retail Mobility Analytics

Repository: GeoPulse-Retail-Mobility-Analytics

GitHub: https://github.com/pavanhm01/GeoPulse-Retail-Mobility-Analytics