-- 2단계 1: 범위 확장 후보 (DuckDB)
-- 실행: python analysis/scripts/run_sql.py analysis/sql/05_expand_scope.sql
--
-- 이 파일이 답할 질문 (결정 기록 7일차(3))
--   1. [검증] 연장 정의(bd_allowed > legal_days - 1)가 맞는가?
--      → 연장 안 된 건의 bd_allowed가 정답 값 한 곳에 몰려 있어야 한다
--   2. [분포] 최근 3개월 기준으로, 안내할 만한 민원이 몇 종인가?
--      → 표본(건수)과 기다림(중앙값) 기준은 이 결과를 보고 정한다

CREATE OR REPLACE VIEW minwon AS
SELECT * FROM 'data/processed/minwon.parquet';

-- 02_by_service.sql의 base와 같은 필터 + aggregate.sql의 최근 3개월
CREATE OR REPLACE VIEW recent AS
SELECT *
FROM minwon
WHERE category NOT IN ('즉결제증명', '즉결기타')
  AND result = '해결'
  AND processed_date >= received_date
  -- 최근 3개월 (aggregate.sql의 recent_start, cutoff와 같은 날짜. 데이터를 갱신하면 여기만 바꾼다)
  -- TODO 1: 아래 두 줄에서 열 하나를 고쳐야 한다.
  --   힌트: aggregate.sql의 recent CTE는 어떤 날짜로 "최근 3개월"을 골랐나? (where m.____ >= p.recent_start)
  --   힌트: cutoff(5/1)를 둔 이유는 "그 뒤에 접수한 건은 아직 처리 안 된 게 빠져 있어서"였다.
  --         그러면 기준이 되는 날짜는 처리일일까, 접수일일까?
  AND received_date >= DATE '2026-02-01'
  AND received_date <  DATE '2026-05-01'
;

-- [검증] 2개 민원의 bd_allowed 분포
--   정답(legal_days - 1): 기초생활보장 29, 도로점용 4
--   볼 것 ① 연장 안 된 비율(약 28%, 32%)만큼이 정답 값 한 곳에 몰려 있는가
--   볼 것 ② 도로점용에서 4와 5처럼 값이 둘로 갈리는가 (5일 이하 계산 방식 문제)
SELECT service_name,
       bd_allowed,
       COUNT(*) AS n,
       -- TODO 2: 이 줄의 n이 같은 민원 전체에서 차지하는 비율(%)을 pct 열로 추가한다.
       --   힌트: 같은 민원의 n을 모두 더한 값 = SUM(COUNT(*)) OVER (PARTITION BY service_name)
       --         (윈도 함수: 줄을 합치지 않고, 같은 민원끼리 묶어서 더한 값을 각 줄 옆에 붙여 준다)
       --   힌트: 비율 계산은 aggregate.sql의 on_time_rate와 같은 모양 → ROUND(100.0 * ___ / ___, 1)
       --   주의: 앞 줄 끝에 쉼표(,)를 붙여야 열이 하나 더 추가된다
       round(100.0 * count(*) / SUM(COUNT(*)) OVER (PARTITION BY service_name), 1) as pct
FROM recent
WHERE service_name IN ('사회보장급여 신청(변경)서-기초생활보장',
                       '도로점용허가(일반)-특별시도·지방도·시 도·군도')
GROUP BY service_name, bd_allowed
ORDER BY service_name, n DESC;

-- [분포] 기준을 정하기 전에 먼저 본다: 최근 3개월 건수와 중앙값이 어떻게 퍼져 있나
SELECT service_name,
       COUNT(*)              AS n_recent,
       MEDIAN(bd_to_process) AS median_bd
FROM recent
GROUP BY service_name
-- TODO 3: 최근 3개월 10건 이상인 민원만 남긴다.
--   힌트: COUNT(*)는 묶은 "뒤"의 값이라 WHERE에는 쓸 수 없다. GROUP BY 다음에 오는 조건은?
--   힌트: 02_by_service.sql에 같은 예시가 있다 (100건 이상 거르기)
having count(*) >= 10
ORDER BY n_recent DESC;
