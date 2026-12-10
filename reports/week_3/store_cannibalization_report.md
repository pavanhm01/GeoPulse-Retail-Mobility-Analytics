# Store Cannibalization Analysis Report

## 1. Objective

Identify retail store pairs with significant customer overlap and examine their potential movement patterns to identify possible store cannibalization risks.

## 2. Dataset Overview

- Store pairs analyzed: 190
- Directed movement combinations: 218
- Source: Synthetic GPS mobility analysis
- Customers represented: 1,000
- Stores represented: 20

## 3. Risk Classification

Store pairs are classified using Jaccard similarity.

- High Risk: Jaccard similarity >= 40%
- Medium Risk: Jaccard similarity >= 25% and < 40%
- Low Risk: Jaccard similarity < 25%

These are project-defined analytical screening thresholds, not industry standards.

## 4. Risk Summary

| Risk Category | Store Pairs | Average Risk Score |
|---|---:|---:|
| High | 8 | 45.52% |
| Medium | 23 | 33.00% |
| Low | 159 | 4.51% |
| Total | 190 | - |

Note: The sum of shared-customer counts across store pairs is not a unique customer count because customers may occur in multiple pairs.

## 5. Top High-Risk Store Pairs

| Store Pair | Common Customers | Jaccard Similarity | Movement Records |
|---|---:|---:|---:|
| STORE_014 – STORE_017 | 139 | 49.29% | 122 |
| STORE_004 – STORE_005 | 92 | 47.18% | 80 |
| STORE_008 – STORE_018 | 188 | 46.53% | 156 |
| STORE_004 – STORE_013 | 115 | 46.00% | 90 |
| STORE_002 – STORE_010 | 53 | 45.69% | 35 |
| STORE_009 – STORE_019 | 180 | 45.00% | 151 |
| STORE_011 – STORE_012 | 172 | 43.88% | 143 |
| STORE_012 – STORE_019 | 168 | 40.58% | 131 |

## 6. Correlation Analysis

| Relationship | Correlation |
|---|---:|
| Common Customers vs Jaccard Similarity | 0.919 |
| Common Customers vs Movement Records | 0.993 |
| Jaccard Similarity vs Movement Records | 0.915 |

The results show strong positive relationships between customer overlap, Jaccard similarity, and movement records.

These are descriptive correlations and do not establish causation or independently validate actual cannibalization.

## 7. Directional Movement Analysis

Directional balance was calculated using the smaller directional movement count divided by the larger directional movement count, multiplied by 100.

Important observations:

- STORE_011 – STORE_012: 98.61% directional balance.
- STORE_014 – STORE_017: 96.77% directional balance.
- STORE_008 – STORE_018: 90.24% directional balance.
- STORE_002 – STORE_010: 75.00% directional balance.

These results indicate that movement counts between several high-risk store pairs are relatively balanced in both directions.

## 8. Key Findings

1. Eight store pairs were classified as high risk.
2. STORE_014 and STORE_017 recorded the highest Jaccard similarity at 49.29%.
3. STORE_008 and STORE_018 recorded the highest movement activity among the high-risk pairs, with 156 movement records.
4. STORE_011 and STORE_012 showed the most balanced directional movement among the high-risk pairs.
5. Strong positive correlations were observed between customer overlap and movement-related metrics.

## 9. Validation Results

| Metric | Result |
|---|---:|
| Total Store Pairs | 190 |
| Missing Values | 0 |
| Duplicate Store Pairs | 0 |
| Invalid Risk Scores | 0 |
| High-Risk Pairs | 8 |
| Medium-Risk Pairs | 23 |
| Low-Risk Pairs | 159 |

## 10. Limitations

- The dataset contains synthetic GPS mobility records.
- Customer overlap does not prove sales cannibalization.
- Movement records do not establish actual direct journeys.
- Sales, revenue, profitability, and purchase data are not included.
- Risk categories are analytical screening indicators, not statistically validated business conclusions.
- Correlations describe relationships within the analyzed dataset and do not establish causation.

## 11. Conclusion

The store cannibalization analysis identified eight high-risk store pairs based on customer overlap.

Combining customer overlap, movement records, correlation analysis, and directional movement patterns provides a broader understanding of potential relationships between retail stores.

The identified pairs can be prioritized for further investigation using actual sales, revenue, and transaction data.