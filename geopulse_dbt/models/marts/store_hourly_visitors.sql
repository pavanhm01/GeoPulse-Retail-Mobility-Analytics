WITH store_gps_matches AS (

    SELECT
        s.STORE_ID,
        s.STORE_NAME,
        s.STORE_CATEGORY,
        g.CUSTOMER_ID,
        g.GPS_TIMESTAMP

    FROM {{ ref('stg_gps_mobility') }} g

    INNER JOIN {{ ref('stg_retail_stores') }} s
        ON ST_DISTANCE(
            g.LOCATION,
            s.STORE_LOCATION
        ) <= 500

)

SELECT
    STORE_ID,
    STORE_NAME,
    STORE_CATEGORY,
    TO_DATE(GPS_TIMESTAMP) AS VISIT_DATE,
    DATE_PART('HOUR', GPS_TIMESTAMP) AS VISIT_HOUR,
    COUNT(DISTINCT CUSTOMER_ID) AS UNIQUE_VISITORS

FROM store_gps_matches

GROUP BY
    STORE_ID,
    STORE_NAME,
    STORE_CATEGORY,
    TO_DATE(GPS_TIMESTAMP),
    DATE_PART('HOUR', GPS_TIMESTAMP)