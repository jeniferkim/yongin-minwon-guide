-- 모델에 넣을 정보(특성) 확인
-- 실행: python3 analysis/scripts/run_sql.py analysis/sql/03_features.sql
-- 대상: 기초생활보장, 도로점용허가 / 필터(where): 즉결 제외, '해결', 처리일 >= 접수일
-- todo
-- 처리부서·민원구분 종류 수
-- 요일·월별 소요 근무일, bd_allowed 값 종류, 학습·평가 기간별 건수

CREATE OR REPLACE VIEW minwon AS
SELECT * FROM 'data/processed/minwon.parquet';

-- 1. 두 민원에서 처리부서가 몇 종류인지, 민원구분이 몇 종류인지
select service_name, count(distinct department) as n_departments, count(distinct category) as n_categories 
from minwon
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
    and service_name in ('사회보장급여 신청(변경)서-기초생활보장', '도로점용허가(일반)-특별시도·지방도·시 도·군도')
-- where은 열 이름이 아니라 조건이 들어감. 남길 행의 조건!!
group by service_name;-- 두 민원에서 각각 몇 종류인지. 민원사무별로 묶어야 함


-- 2. (부서가 여러 개라면) 부서별 건수와 소요 근무일 중앙값
select service_name, department, count(*) as n, median(bd_to_process) as median_bd from minwon
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
    and service_name in ('사회보장급여 신청(변경)서-기초생활보장', '도로점용허가(일반)-특별시도·지방도·시 도·군도') -- 전체 이름 그대로 써야함
group by service_name, department -- 민원사무 + 부서 조합마다 한 줄이 됨
order by service_name, count(*) desc; -- 민원별로 건수가 많은 순서로 정렬


-- 3. 접수 요일별, 접수 월별 소요 근무일 중앙값
-- 요일: isodow(received_date) 월:1 - 일:7
-- 월: month(received_date)
-- 요일별과 월별의 차이는 중앙값 식 x. "무엇을 묶느냐(group by)에서 생김" -> 쿼리 2개로

-- 3-1. 요일별
select service_name, isodow(received_date) as weekday, count(*) as n, median(bd_to_process) as median_bd
from minwon
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
    and service_name in ('사회보장급여 신청(변경)서-기초생활보장', '도로점용허가(일반)-특별시도·지방도·시 도·군도')
group by service_name, isodow(received_date)
order by service_name, weekday;

-- 3-2. 월별
select service_name, month(received_date) as month, count(*) as n, median(bd_to_process) as median_bd
from minwon
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
    and service_name in ('사회보장급여 신청(변경)서-기초생활보장', '도로점용허가(일반)-특별시도·지방도·시 도·군도')
group by service_name, month(received_date)
order by service_name, month;


-- 4. bd_allowed 값이 몇 종류인지
-- 4-1. bd_allowed 값이 몇 종류인지 (몇 종류인가. 개수)
select service_name, count(distinct bd_allowed) as n_values
from minwon
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
    and service_name in ('사회보장급여 신청(변경)서-기초생활보장', '도로점용허가(일반)-특별시도·지방도·시 도·군도')
group by service_name;

-- 4-2. 어떤 값이 많은지 (민원별 상위 값) -> 4-1만으로는 판단 어려움. (어떻게 나뉘어 있나. 분포)
select service_name, bd_allowed, count(*) as n
from minwon
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
    and service_name in ('사회보장급여 신청(변경)서-기초생활보장', '도로점용허가(일반)-특별시도·지방도·시 도·군도')
group by service_name, bd_allowed
order by service_name, n desc;


-- 5. (기간을 정한 뒤) 학습 기간과 평가 기간의 건수
-- 기간을 정하는 방법 1. 평가는 학습보다 미래여야 한다 2. 데이터가 왜곡된 구간은 뺀다
-- 5-1. 월별 건수와 소요 근무일 (기간을 정하기 위한 근거)
--   최근 달로 갈수록 건수와 중앙값이 갑자기 줄어들면, 아직 처리되지 않은 건이 빠진 것(가설)
select service_name,
       strftime(received_date, '%Y-%m') as ym,
       count(*) as n,
       median(bd_to_process) as median_bd,
       quantile_cont(bd_to_process, 0.9) as p90_bd
from minwon
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
    and service_name in ('사회보장급여 신청(변경)서-기초생활보장', '도로점용허가(일반)-특별시도·지방도·시 도·군도')
group by service_name, ym
order by service_name, ym;

-- 5-2. 학습·평가 기간별 건수
--   학습: 2025-09 ~ 2026-02 (6개월) / 평가: 2026-03 ~ 04 (2개월)
--   제외: 2025-08(23일부터라 한 달이 안 됨), 2026-05 이후(최근 달 왜곡)
--   CASE WHEN: 조건에 따라 값을 붙이는 문법. 위에서부터 차례로 확인하고, 처음 맞는 조건의 값을 붙인다
select service_name,
       case
           when received_date <  date '2025-09-01' then '제외(앞)'
           when received_date <  date '2026-03-01' then '학습'
           when received_date <  date '2026-05-01' then '평가'
           else '제외(뒤)'
       end as split,
       count(*) as n,
       median(bd_to_process) as median_bd
from minwon
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
    and service_name in ('사회보장급여 신청(변경)서-기초생활보장', '도로점용허가(일반)-특별시도·지방도·시 도·군도')
group by service_name, split
order by service_name, split;