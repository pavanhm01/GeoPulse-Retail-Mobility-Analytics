GeoPulse – Week 1 Technical Report
Synthetic GPS Data Generation, Preprocessing and Snowflake Integration
Project: GeoPulse – Hyper-Local Retail Mobility Analytics
Organization: Infotact Solutions
Internship role: Data Associate L1 Intern – Data Analytics
Reporting period: Week 1
Repository: GeoPulse-Retail-Mobility-Analytics
1. Objective
The objective of Week 1 was to establish the data foundation for GeoPulse by generating synthetic customer mobility records, preparing and validating the GPS data, creating the required Snowflake tables, and loading the GPS and retail-store datasets into Snowflake. A native Snowflake GEOGRAPHY value was created for each GPS record to support later spatial analysis.
2. Technologies and tools
- Python
- Pandas and NumPy
- Snowflake
- Snowflake Connector for Python and write_pandas
- Visual Studio Code
- Git and GitHub
3. Synthetic data generation
A synthetic dataset was generated because a real customer-location dataset was not available. It represents simulated mobility patterns, not live customer tracking.
Parameter	Generated value
Simulated customers	1,000
Retail stores	20
Observation period	7 days
GPS sampling interval	15 minutes
Total GPS records	336,000


GPS dataset fields
Column	Description
event_id	Unique identifier for a GPS observation
customer_id	Simulated customer identifier
timestamp	Date and time of the observation
latitude	Latitude coordinate
longitude	Longitude coordinate
accuracy_m	Simulated GPS accuracy in metres


Store dataset fields
Column	Description
store_id	Unique store identifier
store_name	Store name
store_category	Retail category
latitude	Store latitude
longitude	Store longitude


The synthetic movement logic models simplified movement between home and nearby stores, including dwell periods and small coordinate variations. It uses simplified/interpolated movement rather than real road-network routes.
4. Data preprocessing and validation
The preprocessing stage prepares the generated GPS records for downstream analysis and database loading. The workflow includes timestamp parsing, checks for required fields, handling missing and duplicate records according to the cleaning logic, coordinate-range validation, and saving the cleaned dataset.

The cleaned GPS dataset used by the Snowflake loader is:

data/processed/cleaned_gps_mobility.csv

Raw and processed datasets are retained locally and excluded from Git tracking to avoid committing large generated data files.
5. Snowflake database design
The Snowflake objects used are:
- Database: GEOPULSE_DB
- Schema: RETAIL_ANALYTICS
- GPS table: GPS_MOBILITY
- Store table: RETAIL_STORES
The GPS table stores event ID, customer ID, timestamp, coordinates and accuracy. It also contains a native LOCATION GEOGRAPHY column. The store table stores each store's ID, name, category and coordinates.
Creating geographic points
The GPS LOCATION column is populated in Snowflake using:
ST_MAKEPOINT(LONGITUDE, LATITUDE)
This creates a geographic point from each record's longitude and latitude. Longitude is supplied before latitude.
6. Data loading workflow
The Python loader src/database/load_data_to_snowflake.py performs these operations:
1. Loads connection configuration from environment variables.
2. Reads the cleaned GPS dataset and store dataset.
3. Checks required GPS columns and validates coordinate ranges.
4. Connects to Snowflake using the configured authentication method.
5. Ensures that the GPS table has a LOCATION GEOGRAPHY column.
6. Loads GPS records into GPS_MOBILITY.
7. Populates geographic points using ST_MAKEPOINT.
8. Loads store records into RETAIL_STORES.
9. Verifies record counts and geographic values in Snowflake.
Credentials and local environment files must not be committed to the repository.
7. Validation results
Validation	Result
GPS records loaded	336,000
GPS records with GEOGRAPHY values	336,000
Valid GEOGRAPHY values	336,000
Null GEOGRAPHY values	0
Retail store records loaded	20


A timestamp conversion issue occurred during upload. The loader was updated to format timestamps consistently before using write_pandas. The resulting Snowflake timestamp values were then checked and confirmed to represent the expected dates and times.
8. Challenges and resolutions
Timestamp conversion: Pandas datetime values did not initially arrive in Snowflake with the expected dates. The loader was updated to convert timestamps to a consistent formatted string before upload, and the loaded values were verified.

Geographic representation: Latitude and longitude columns alone do not provide a native spatial object for spatial functions. A Snowflake GEOGRAPHY column was added and populated with ST_MAKEPOINT to support later spatial queries.
9. Key source files and outputs
Path	Purpose
src/data_generation/generate_gps_data.py	Generates synthetic GPS and store datasets
src/preprocessing/clean_gps_data.py	Cleans and prepares GPS records
src/database/load_data_to_snowflake.py	Loads datasets and validates Snowflake data
data/raw/	Locally generated raw datasets
data/processed/	Locally prepared datasets


10. Conclusion
Week 1 established the data foundation for GeoPulse. A synthetic mobility dataset containing 336,000 GPS observations for 1,000 simulated customers and 20 stores was generated and preprocessed. GPS and store records were loaded into Snowflake, and all 336,000 GPS records were verified to have valid, non-null native GEOGRAPHY values. This data foundation supports the spatial processing, retail catchment analysis, customer footfall analysis and dbt transformations carried out in Week 2.
11. Data limitations
- The dataset is synthetic and does not represent actual customer movements.
- Simulated movement paths are simplified and are not road-network trajectories.
- Results derived from this dataset demonstrate the analytics workflow and should not be interpreted as real-world retail measurements.