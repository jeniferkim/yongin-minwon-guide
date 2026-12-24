/* service_stats 채우기
aggregate.sql이 자동으로 계산하는 테이블
   - "최근 3개월"이 정확히 어느 기간인지 정하기
   - "최근이 평소보다 느리다"의 기준 정하기
   - 결과가 3일차·12/3 숫자와 맞는지 확인
   - (12/6 추가) 처리 기간이 연장된 건만 따로 집계. 법정 처리기간(service_guide.legal_days)을 쓰므로 guide.sql을 먼저 실행해야 한다
*/

-- 다시 실행해도 같은 결과가 되도록 먼저 비운다 (멱등성. 같은 작업을 여러 번 해도 결과가 같음)
-- service_stats는 원본(minwon)에서 계산해 낸 결과 -> 언제든 다시 만들 수 있음. 지우고 새로 만드는 게 가장 단순, 안전
truncate service_stats;

insert into service_stats
(service_name, department, n_samples, bd_p25, bd_median, bd_p75,
 on_time_rate, recent_slower, as_of_date,
 bd_median_extended, bd_p75_extended, extended_rate)
with params as (
    -- 데이터를 갱신하면 여기만 바꾼다 (1년 뒤 데이터가 갱신되면 여기만 바꾸면 됨)
    select date '2026-08-20' as as_of_date,     -- 데이터 기준일
           date '2026-02-01' as recent_start,   -- 최근 3개월 시작
           date '2026-05-01' as cutoff          -- 이 날부터는 처리 안 된 건이 빠져서 제외
),
     usual as (
         -- 평소: cutoff 이전 접수분 전체의 75% 지점
         select m.service_name,
                percentile_cont(0.75) within group (order by m.bd_to_process) as usual_p75
from minwon m, params p
where m.received_date < p.cutoff
group by m.service_name
    ),
    recent as (
    -- 최근 3개월: recent_start 이상, cutoff 미만
    select m.service_name,
        count(*) as n_samples, -- TODO 1: 건수
    -- TODO 2: 25% 지점, 중앙값, 75% 지점 (위 usual의 percentile_cont를 참고)
        percentile_cont(0.25) within group (order by m.bd_to_process) as bd_p25,
        percentile_cont(0.50) within group (order by m.bd_to_process) as bd_median,
        percentile_cont(0.75) within group (order by m.bd_to_process) as bd_p75,
        round(100.0 * count(*) filter (where m.processed_date <= m.due_date) / count(*), 1) as on_time_rate,
        -- 연장된 건: 처리예정일까지 근무일 수가 법정 기본값(접수일 포함이라 legal_days - 1)보다 큼
        -- TODO C (7일차(5)): 아래 연장 계산 3개를 각각 case when g.extension_ok = 'Y' then (원래 식) end 로 감싼다.
        --   이유: extension_ok가 'Y'가 아니면 NULL("모른다")이 들어가야 한다. 감싸지 않으면 0%가 나와서 "연장 없음"처럼 보인다.
        --   힌트: else를 쓰지 않으면 조건이 거짓일 때 자동으로 NULL이 들어간다.
        --   주의: 열 이름(as bd_median_extended 등)은 end 뒤로 옮긴다 → case when ... then ... end as bd_median_extended
        case when g.extension_ok = 'Y'
             then percentile_cont(0.50) within group (order by m.bd_to_process)
                      filter (where m.bd_allowed > g.legal_days - 1)
        end as bd_median_extended,
        case when g.extension_ok = 'Y'
             then percentile_cont(0.75) within group (order by m.bd_to_process)
                      filter (where m.bd_allowed > g.legal_days - 1)
        end as bd_p75_extended,
        case when g.extension_ok = 'Y'
            then round(100.0 * count(*) filter (where m.bd_allowed > g.legal_days - 1) / count(*), 1)
        end as extended_rate
    from minwon m
             -- TODO D (7일차(4)·(5)): join을 left join으로 바꾼다.
             --   이유: join은 service_guide에 있는 민원(직접 확인한 22종)만 남긴다. 44종 모두 소요 기간을 계산하려면
             --         service_guide에 없는 민원도 남겨야 한다. left join이면 g.legal_days, g.extension_ok가 NULL로 채워진다.
             left join service_guide g on g.service_name = m.service_name
             cross join params p
    where m.received_date >= p.recent_start
    -- TODO 4: where 조건 (최근 3개월)
        and m.received_date < p.cutoff
    group by m.service_name, g.extension_ok
    -- TODO E: group by에 g.extension_ok를 추가한다.
    --   이유: TODO C의 case when은 집계 함수 바깥에서 g.extension_ok를 쓴다. PostgreSQL은 묶은 뒤 민원당 값이 하나인지
    --         확신할 수 없어서 오류를 낸다 ("must appear in the GROUP BY clause"). 민원 하나에 extension_ok는 하나뿐이라 결과는 같다.

    )
select r.service_name,
       '전체',
       r.n_samples,
       r.bd_p25, r.bd_median, r.bd_p75,
       r.on_time_rate,
       r.bd_median > u.usual_p75,   -- (나) 기준: 최근 중앙값이 평소 범위를 넘으면 느림
       p.as_of_date,
       r.bd_median_extended, r.bd_p75_extended, r.extended_rate
from recent r
         join usual u on u.service_name = r.service_name
         cross join params p;
