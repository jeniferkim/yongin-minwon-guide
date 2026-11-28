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
