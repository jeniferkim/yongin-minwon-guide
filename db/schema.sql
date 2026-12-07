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
    bd_median_extended numeric(5, 1) not null,
    bd_p75_extended numeric(5, 1) not null,
    extended_rate numeric(5, 1) not null,   -- 연장된 건의 비율 (%)
    primary key (service_name, department)
);

-- 민원 안내 정보
create table service_guide(
    service_name text primary key,   
    display_name text not null,   
    process_steps text not null,
    legal_days integer not null,
    contact text not null,
    code text not null unique -- 주소에 쓰는 바뀌지 않는 코드 (basic-living 등)
);