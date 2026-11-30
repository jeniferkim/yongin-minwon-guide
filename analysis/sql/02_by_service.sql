-- 2일차: 민원사무별 소요 근무일 (DuckDB)
-- 실행: python analysis/scripts/run_sql.py analysis/sql/02_by_service.sql
--
-- 1일차 결정(docs/DECISIONS.md) 반영
--   - 즉결 민원(즉결제증명·즉결기타)은 대부분 당일 처리 → 안내가 필요 없으므로 제외
--   - 처리결과가 '해결'인 건만 사용 (착오·취하·오류·중복접수 등은 실제 처리 기간이 아님)
--   - 처리일자가 접수일자보다 빠른 건(약 1%)은 기록 시점 문제로 보고 제외

CREATE OR REPLACE VIEW minwon AS
SELECT * FROM 'data/processed/minwon.parquet';

CREATE OR REPLACE VIEW base AS
SELECT *
FROM minwon
WHERE category NOT IN ('즉결제증명', '즉결기타')
  AND result = '해결'
  AND processed_date >= received_date;

-- 남은 규모: 민원구분별 건수
SELECT category, COUNT(*) AS n,
       ROUND(100.0 * COUNT(*) FILTER (WHERE processed_date = received_date) / COUNT(*), 1) AS pct_same_day
FROM base GROUP BY 1 ORDER BY n DESC;

-- 민원사무별 소요 근무일과 처리 기한
SELECT
    service_name,
    category,
    COUNT(*)                                       AS n,
    MEDIAN(bd_allowed)                             AS median_bd_allowed,
    QUANTILE_CONT(bd_to_process, 0.25)             AS p25_bd,
    MEDIAN(bd_to_process)                          AS median_bd,
    QUANTILE_CONT(bd_to_process, 0.75)             AS p75_bd,
    QUANTILE_CONT(bd_to_process, 0.9)              AS p90_bd,
    ROUND(100.0 * COUNT(*) FILTER (WHERE label = 'on_time') / COUNT(*), 1) AS pct_on_time
FROM base
GROUP BY service_name, category
HAVING COUNT(*) >= 100
ORDER BY n DESC
LIMIT 30;

-- 소요 기간 편차가 큰 민원사무 (안내가 가장 필요한 후보: 기다림이 길고 들쭉날쭉한 것)
SELECT
    service_name,
    COUNT(*)                                       AS n,
    MEDIAN(bd_allowed)                             AS median_bd_allowed,
    QUANTILE_CONT(bd_to_process, 0.25)             AS p25_bd,
    QUANTILE_CONT(bd_to_process, 0.75)             AS p75_bd,
    QUANTILE_CONT(bd_to_process, 0.75) - QUANTILE_CONT(bd_to_process, 0.25) AS iqr_bd
FROM base
GROUP BY service_name
HAVING COUNT(*) >= 200 AND MEDIAN(bd_allowed) >= 3
ORDER BY iqr_bd DESC, n DESC
LIMIT 20;

-- 시민 안내 문장 초안 (2개 고른 뒤)
-- "이 민원은 최근 1년 N건 중 절반이 X근무일 안에, 4건 중 3건이 Y근무일 안에 처리됐어요 (처리 기한 Z근무일)"
