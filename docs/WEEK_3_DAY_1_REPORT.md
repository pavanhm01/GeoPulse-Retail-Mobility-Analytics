# Week 3 – Day 1 Report
## Customer Movement and Store Overlap Analysis

### 1. Objective

The objective of Day 1 was to analyze customer movement patterns across retail stores using potential visit records generated from synthetic GPS mobility data.

The analysis focuses on:
- Identifying customers associated with multiple stores.
- Analyzing chronological store-to-store transitions.
- Measuring customer overlap between retail stores.
- Identifying potential store overlap patterns for further retail analysis.

### 2. Dataset Details

Input dataset: `customer_potential_visits.csv`

| Parameter | Value |
|---|---:|
| Total potential visits | 7,080 |
| Unique customers | 1,000 |
| Unique retail stores | 20 |
| Observation period | 7 days |

### 3. Methodology

**Customer Movement Analysis**

Customer visit records were grouped by customer ID and sorted chronologically using visit start timestamps.

Consecutive records belonging to different stores were identified as store-to-store movement transitions.

**Customer Store Overlap Analysis**

All possible unordered pairs of retail stores were analyzed.

The number of customers associated with both stores was calculated.

Jaccard similarity was used to measure customer overlap:

Jaccard Similarity = (Common Customers / Total Unique Customers Across Both Stores) × 100

**Customer Summary**

The analysis calculated:
- Total potential visits per customer.
- Number of unique stores associated with each customer.
- Total estimated dwell time.
- Whether a customer was associated with multiple stores.

### 4. Analysis Results

| Metric | Result |
|---|---:|
| Total potential visits | 7,080 |
| Unique customers | 1,000 |
| Unique stores | 20 |
| Customers associated with multiple stores | 1,000 |
| Store-to-store transitions | 4,832 |
| Directed store transition combinations | 218 |
| Store pairs analyzed | 190 |

### 5. Top Customer Overlap Results

| Store Pair | Common Customers | Jaccard Similarity |
|---|---:|---:|
| STORE_014 – STORE_017 | 139 | 49.29% |
| STORE_004 – STORE_005 | 92 | 47.18% |
| STORE_008 – STORE_018 | 188 | 46.53% |
| STORE_004 – STORE_013 | 115 | 46.00% |
| STORE_002 – STORE_010 | 53 | 45.69% |

STORE_014 and STORE_017 recorded the highest Jaccard similarity among the analyzed store pairs.

These results indicate substantial customer-group overlap in the synthetic dataset.

### 6. Data Validation

Source dataset validation:

| Validation | Result |
|---|---:|
| Source records | 7,080 |
| Missing required values | 0 |
| Duplicate visit records | 0 |
| Invalid visit time ranges | 0 |
| Unique customers | 1,000 |
| Unique stores | 20 |

Generated output validation:

| Output Dataset | Rows | Missing Values |
|---|---:|---:|
| Customer movement summary | 1,000 | 0 |
| Store movement summary | 218 | 0 |
| Customer store overlap | 190 | 0 |

No duplicate customer IDs or duplicate store-pair combinations were detected.

Jaccard similarity values ranged from 0% to approximately 49.29%.

### 7. Generated Output Files

The analysis generated five CSV output files:

1. `customer_movement_summary.csv` – Customer-level movement statistics.
2. `customer_movement_transitions.csv` – Detailed chronological store-to-store transitions and estimated time gaps.
3. `store_movement_summary.csv` – Directed store-to-store movement statistics.
4. `customer_store_overlap.csv` – Shared customers, overlap percentages and Jaccard similarity.
5. `movement_validation_results.csv` – Data validation results.

All output files are stored in:

`reports/week_3/`

Python source code:

`src/spatial_analysis/analyze_customer_movement.py`
### 8. Limitations

- The dataset contains synthetic GPS mobility records.
- Potential visits are proximity-based estimates, not confirmed physical visits.
- Consecutive store records do not necessarily represent direct journeys between stores.
- Customer overlap indicates shared customer associations, not confirmed store cannibalization.
- The results should not be interpreted as actual purchasing behavior.

### 9. Conclusion

Customer movement and store overlap analysis was successfully implemented using Python and Pandas.

The analysis processed 7,080 potential visit records across 1,000 customers and 20 retail stores. It identified 4,832 consecutive different-store transitions and analyzed all 190 possible unordered store pairs.

The generated datasets provide a foundation for further retail mobility analysis, including store cannibalization risk assessment and interactive dashboard development.

**Status: Week 3 Day 1 analysis and initial validation completed.**