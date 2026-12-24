/* service_guide 채우기
    출처: 정부24 민원 안내 (2026-12-03 확인)
    사람이 확인해서 채우는 테이블
*/

truncate service_guide;

insert into service_guide (code, service_name, display_name, process_steps, legal_days, contact, extension_ok)
 -- insert문은 요 괄호 안에 적은 순서대로 열에 들어감!
values
    ('basic-living',
     '사회보장급여 신청(변경)서-기초생활보장',
     '기초생활보장 신청',
     '접수(주소지 행정복지센터) → 처리(구청 사회복지과)',
     30,
     '주소지 읍·면·동 행정복지센터 또는 구청 사회복지과',
     'Y'),
    ('road-occupancy',
     '도로점용허가(일반)-특별시도·지방도·시 도·군도',
     '도로점용허가',
     '접수 → 처리(구청 건설과)',
     5,
     '관할 구청 건설과',
     'N');