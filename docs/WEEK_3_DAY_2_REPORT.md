# Week 3 – Day 2 Report
## Store Cannibalization Analysis

### 1. Objective

Analyze customer overlap between retail store pairs and combine customer movement patterns to identify potential store cannibalization risks.

### 2. Input Datasets

The analysis used the following Week 3 Day 1 outputs:

- `customer_store_overlap.csv`
- `store_movement_summary.csv`

### 3. Implementation

Developed:

`src/spatial_analysis/analyze_store_cannibalization.py`

The program performs:

1. Input dataset loading.
2. Required-column and missing-value validation.
3. Store-pair identification.
4. Directional movement aggregation.
5. Customer overlap analysis.
6. Jaccard similarity-based risk classification.
7. Risk ranking.
8. Summary generation and output validation.

### 4. Risk Classification Results

| Risk Category | Store Pairs |
|---|---:|
| High | 8 |
| Medium | 23 |
| Low | 159 |
| Total | 190 |

### 5. Additional Analysis

Three additional analytical investigations were performed:

**Correlation Analysis**

- Common customers vs Jaccard similarity: 0.919.
- Common customers vs movement records: 0.993.
- Jaccard similarity vs movement records: 0.915.

**Directional Movement Analysis**

Compared movement counts in both directions for each unordered store pair.

**High-Risk Pair Investigation**

All eight high-risk pairs were examined using common customers, Jaccard similarity, movement records, and directional balance.

### 6. Output Files

Generated the following files:

- `reports/week_3/store_cannibalization_analysis.csv`
- `reports/week_3/store_cannibalization_summary.csv`
- `reports/week_3/store_cannibalization_report.md`

### 7. Validation

- 190 store pairs analyzed.
- Zero missing values.
- Zero duplicate store pairs.
- Zero invalid risk scores.
- Eight high-risk pairs identified.
- Twenty-three medium-risk pairs identified.
- 159 low-risk pairs identified.

### 8. Technologies Used

- Python
- Pandas
- CSV data processing
- Statistical correlation
- Jaccard similarity
- Data validation

### 9. Limitations

The analysis uses synthetic GPS mobility data. Customer overlap and movement patterns indicate potential relationships between stores but cannot establish actual sales cannibalization.

Actual transaction, sales, and revenue data would be required for business-level confirmation.

### 10. Day 2 Outcome

Completed the store cannibalization screening analysis, integrated movement information, investigated high-risk store pairs, performed correlation and directional movement analysis, and generated analytical reports.

**Status: Week 3 Day 2 analysis completed.**
