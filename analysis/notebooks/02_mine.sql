-- TODO
-- 1. 즉결 민원(즉결제증명, 즉결기타)을 뺀 행이 몇 건인지 세기
-- 2. 처리결과가 해결인 것만 남기고, 처리일이 접수일보다 빠른 건 빼기
-- 3. 민원사무별로 건수와 소요 근무일 중앙값 구하기
-- 4. 건수 100건 이상인 민원사무만, 건수 순으로 20개 보기

-- COLUMNS = {
--     "접수일자": "received_date",
--     "민원사무명": "service_name",
--     "민원구분": "category",
--     "처리결과": "result",
--     "처리일자": "processed_date",
--     "처리예정일자": "due_date",
--     "처리부서": "department",
--     "데이터기준일자": "as_of_date",
-- }
-- DATE_COLS = ["received_date", "processed_date", "due_date", "as_of_date"]

-- -- 이상치 1: 처리일자가 접수일자보다 빠른 건은 어떤 민원인가?
-- SELECT service_name, category, result, COUNT(*) AS n,
--        MIN(processed_date - received_date) AS min_gap,
--        MAX(processed_date - received_date) AS max_gap
-- FROM minwon
-- WHERE processed_date < received_date -- 처리일자 < 접수일자
-- GROUP BY 1, 2, 3 ORDER BY n DESC LIMIT 15;

-- -- 이상치 2: 처리예정일자가 접수일자와 같은 날인 비율 (즉시 처리 민원이 많은가?)
-- SELECT
--     ROUND(100.0 * COUNT(*) FILTER (WHERE due_date = received_date) / COUNT(*), 1) AS pct_due_same_day,
--     ROUND(100.0 * COUNT(*) FILTER (WHERE processed_date = received_date) / COUNT(*), 1) AS pct_processed_same_day
-- FROM minwon;

CREATE TABLE minwon AS
SELECT * FROM 'data/processed/minwon.parquet';

-- 1. 즉결 민원(즉결제증명, 즉결기타)을 뺀 행이 몇 건인지 세기
select
   COUNT(*) - COUNT(*) FILTER (WHERE category in ('즉결제증명', '즉결기타')) -- 이건 즉결제증명, 즉결기타? 근데 전체를 어케 표현하지
from minwon;

-- sol2) 즉결이 아닌 행만 남기고 세는 방법. 이거에 익숙해지면 좋음
-- WHERE category NOT IN ('즉결제증명', '즉결기타')

-- where: 행을 걸러 내고 계산, filter: 행은 그대로 두고 계산에서 조건 걺

-- 2. 처리결과가 해결인 것만 남기고, 처리일이 접수일보다 빠른 건 빼기
select count(*) from minwon
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date);

-- 3. 민원사무별로 건수와 소요 근무일 중앙값 구하기
select service_name, count(*), median(bd_to_process) from minwon
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
group by service_name;

-- 4. 건수 100건 이상인 민원사무만, 건수 순으로 20개 보기
select service_name, count(*) from minwon
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
group by service_name
having count(*) >= 100
order by count(*) desc
limit 20;