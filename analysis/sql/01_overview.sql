-- 1일차: 데이터 개요 (DuckDB)
-- 실행: duckdb -c ".read analysis/sql/01_overview.sql"  (저장소 루트에서)

CREATE OR REPLACE VIEW minwon AS
SELECT * FROM 'data/processed/minwon.parquet';

-- 전체 규모와 기간
SELECT
    COUNT(*)                         AS n,
    MIN(received_date)               AS first_received,
    MAX(received_date)               AS last_received,
    MAX(as_of_date)                  AS as_of,
    COUNT(DISTINCT service_name)     AS n_services,
    COUNT(DISTINCT department)       AS n_departments
FROM minwon;

-- 열별 빈 값 비율
SELECT
    ROUND(100.0 * COUNT(*) FILTER (WHERE processed_date IS NULL) / COUNT(*), 1) AS pct_no_processed_date,
    ROUND(100.0 * COUNT(*) FILTER (WHERE due_date IS NULL)       / COUNT(*), 1) AS pct_no_due_date,
    ROUND(100.0 * COUNT(*) FILTER (WHERE department IS NULL)     / COUNT(*), 1) AS pct_no_department
FROM minwon;

-- 민원구분 · 처리결과 값 확인
SELECT category, COUNT(*) AS n FROM minwon GROUP BY 1 ORDER BY n DESC;
SELECT result,   COUNT(*) AS n FROM minwon GROUP BY 1 ORDER BY n DESC;

-- 월별 접수 건수 (시간 순서로 학습/평가를 나눌 때 참고)
SELECT date_trunc('month', received_date) AS month, COUNT(*) AS n
FROM minwon GROUP BY 1 ORDER BY 1;

-- 이상치 1: 처리일자가 접수일자보다 빠른 건은 어떤 민원인가?
SELECT service_name, category, result, COUNT(*) AS n,
       MIN(processed_date - received_date) AS min_gap,
       MAX(processed_date - received_date) AS max_gap
FROM minwon
WHERE processed_date < received_date -- 처리일자 < 접수일자
GROUP BY 1, 2, 3 ORDER BY n DESC LIMIT 15;

-- 이상치 2: 처리예정일자가 접수일자와 같은 날인 비율 (즉시 처리 민원이 많은가?)
SELECT
    ROUND(100.0 * COUNT(*) FILTER (WHERE due_date = received_date) / COUNT(*), 1) AS pct_due_same_day,
    ROUND(100.0 * COUNT(*) FILTER (WHERE processed_date = received_date) / COUNT(*), 1) AS pct_processed_same_day
FROM minwon;

-- 허용 근무일(bd_allowed) 분포: 처리 기한이 몇 근무일로 잡혀 있나
SELECT bd_allowed, COUNT(*) AS n
FROM minwon GROUP BY 1 ORDER BY n DESC LIMIT 15;
