-- 기준 모델 만들기 (쿼리 2개)
-- 공통 설정
-- 대상: 두 민원 (2일차 조건 세 줄 + service_name IN (…))
-- N: 기초생활보장 34, 도로점용 10 (학습 기간 중앙값)
-- 정답: bd_to_process <= N이면 "끝남", 아니면 "넘음"

CREATE OR REPLACE VIEW minwon AS
SELECT * FROM 'data/processed/minwon.parquet';

-- 4-1. 학습: 기준 모델의 답 정하기 (기초생활보장, N=34)
select count(*) as n, count(*) filter (where bd_to_process <= 34) as n_within ,
    round(100.0 * count(*) filter (where bd_to_process <= 34) / count(*), 1) as pct_within
from minwon -- 근데 N을 어디서 안 불러와도 되나 -> 숫자로 써야함
-- 비율을 왜 쓰라는거지 -> 기준 모델의 답을 정하는 기준이 "절반이 넘는 쪽"이니까.
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
    and service_name = '사회보장급여 신청(변경)서-기초생활보장'
    and received_date >= date '2025-09-01' and received_date < date '2026-03-01';

-- 4-1. 학습 (도로점용, N=10)
select count(*) as n, count(*) filter (where bd_to_process <= 10) as n_within ,
    round(100.0 * count(*) filter (where bd_to_process <= 10) / count(*), 1) as pct_within
from minwon 
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
    and service_name = '도로점용허가(일반)-특별시도·지방도·시 도·군도'
    and received_date >= date '2025-09-01' and received_date < date '2026-03-01';

-- 4-2. 평가: 그 답이 맞은 비율 구하기
select count(*) as n, count(*) filter (where bd_to_process <= 34) as n_within ,
    round(100.0 * count(*) filter (where bd_to_process <= 34) / count(*), 1) as pct_within
from minwon 
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
    and service_name = '사회보장급여 신청(변경)서-기초생활보장'
    and received_date >= date '2026-03-01' and received_date < date '2026-05-01'; -- 시작일 이상, 다음 구간 시작일 미만으로 통일

-- 4-2. 평가 (도로점용, N=10)
select count(*) as n, count(*) filter (where bd_to_process <= 10) as n_within ,
    round(100.0 * count(*) filter (where bd_to_process <= 10) / count(*), 1) as pct_within
from minwon 
where category not in ('즉결제증명', '즉결기타')
    and result = '해결'
    and (received_date <= processed_date)
    and service_name = '도로점용허가(일반)-특별시도·지방도·시 도·군도'
    and received_date >= date '2026-03-01' and received_date < date '2026-05-01';
  