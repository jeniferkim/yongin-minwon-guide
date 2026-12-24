create table minwon (
    id               bigserial primary key,  -- 줄마다 붙는 번호 (자동 증가)
    service_name     text    not null,       -- 민원명
    received_date    date    not null,       -- 접수일
    processed_date   date    not null,       -- 처리일
    due_date         date,                   -- 처리예정일 (빈 값이 있을 수 있음)
    department       text    not null,       -- 부서
    bd_to_process    integer not null,       -- 소요 근무일
    bd_allowed       integer                 -- 허용 근무일
);

-- 공휴일
create table holidays (
    holiday_date date primary key
);

-- 민원별 집계
create table service_stats (
    service_name     text    not null,      
    department       text not null, -- 부서 (민원 전체를 집계한 줄은 '전체')    
    n_samples integer not null,
    bd_p25 numeric(5, 1) not null,
    bd_median numeric(5, 1) not null,
    bd_p75 numeric(5, 1) not null,
    on_time_rate numeric(5, 1) not null,
    recent_slower boolean not null,
    as_of_date date not null,
    -- 처리 기간이 연장된 건만 따로 (연장 = 처리예정일까지 근무일 수 > 법정 처리기간 - 1)
    -- TODO A (7일차(5)): 아래 연장 관련 열 3개에서 not null을 지운다.
    --   이유: extension_ok = 'Y'가 아닌 민원은 연장 비율을 "모른다"(NULL)로 넣기로 했다. 0은 "세어 봤더니 0건"이라 뜻이 다르다.
    --   힌트: not null만 지우면 된다. 타입(numeric(5, 1))은 그대로 둔다.
    bd_median_extended numeric(5, 1),
    bd_p75_extended numeric(5, 1),
    extended_rate numeric(5, 1),   -- 연장된 건의 비율 (%)
    primary key (service_name, department)
);

-- 민원 안내 정보
create table service_guide(
    service_name text primary key,   
    display_name text not null,   
    process_steps text not null,
    legal_days integer not null,
    contact text not null,
    code text not null unique, -- 주소에 쓰는 바뀌지 않는 코드 (basic-living 등)
    -- TODO B (7일차(5)): extension_ok 열을 추가한다. 연장 비율을 보여 줘도 되는 민원인지(사람이 판단한 값).
    --   힌트 1: 위 줄 끝에 쉼표(,)를 붙여야 열을 하나 더 쓸 수 있다.
    --   힌트 2: 값은 'Y' 또는 'N' 두 가지. 타입은 다른 열처럼 text로 두고, 비어 있으면 안 되니 not null.
    --   힌트 3 (선택): 'Y'/'N' 말고 다른 값이 못 들어오게 하려면 check (extension_ok in ('Y', 'N'))를 붙인다.
    --   source_url, checked_date는 제보 기능을 만들 때 추가한다 (지금은 넣지 않는다).
    extension_ok text check(extension_ok in ('Y', 'N')) not null,
    -- 기다리는 사람이 궁금한 것 (7일차(8)): 돈이 언제 / 일정 맞추기 / 끝났는지 확인 / 다른 도움으로 연결
    wait_type text not null check (wait_type in ('payment', 'schedule', 'completion', 'support'))
);