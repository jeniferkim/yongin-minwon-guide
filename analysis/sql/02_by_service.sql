-- 2일차: 민원사무별 기한 내 처리율과 소요 근무일 (DuckDB)

CREATE OR REPLACE VIEW minwon AS
SELECT * FROM 'data/processed/minwon.parquet';

SELECT
    service_name,
    COUNT(*) FILTER (WHERE label <> 'unobservable')                                   AS n_observable,
    ROUND(100.0 * COUNT(*) FILTER (WHERE label = 'on_time')
          / NULLIF(COUNT(*) FILTER (WHERE label <> 'unobservable'), 0), 1)            AS pct_on_time,
    MEDIAN(bd_allowed)                                                                AS median_bd_allowed,
    QUANTILE_CONT(bd_to_process, 0.25)                                                AS p25_bd,
    MEDIAN(bd_to_process)                                                             AS median_bd,
    QUANTILE_CONT(bd_to_process, 0.75)                                                AS p75_bd
FROM minwon
GROUP BY service_name
HAVING COUNT(*) >= 30
ORDER BY n_observable DESC
LIMIT 30;

-- 시민 안내 문장 초안 (2개 고른 뒤 service_name 을 바꿔서 실행)
-- "이 민원 {n}건 중 {on_time}건이 처리예정일 안에 처리됐고, 보통 {p25}~{p75}근무일 걸렸어요"
