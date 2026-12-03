# 용인시 민원 처리 안내 (가칭)

> 민원을 넣은 사람이 "언제쯤 끝날지 모르는 채로 기다리는 시간"을 줄이려면, 공개된 처리 기록으로 **어디까지 안내해도 될까?**
> 진행 중 (2026.11.29 ~ 12.12)

## 이 프로젝트가 답하려는 질문
1. 민원사무별로, 처리예정일 안에 처리된 비율과 실제로 걸린 근무일 수는 어떻게 분포하는가?
2. 접수 시점에 알 수 있는 정보만으로 "처리예정일 안에 처리될지"(또는 "몇 근무일 안에 끝날지")를 얼마나 예측할 수 있는가? (민원사무별 과거 비율 → 로지스틱 회귀 → 작은 MLP)
3. 표본이 적거나 예측이 자주 틀리는 경우, 화면은 **어디까지만 말해야** 하는가?

## 데이터
| 데이터 | 출처 | 항목 |
|---|---|---|
| 경기도 용인시_새올민원 처리 현황 | [공공데이터포털 15133507](https://www.data.go.kr/data/15133507/fileData.do) · 연간 갱신 · 이용허락 제한 없음 | 접수일자, 민원사무명, 민원구분, 처리결과, 처리일자, 처리예정일자, 처리부서, 데이터기준일자 |
| 한국천문연구원_특일 정보 (공휴일 API) | [공공데이터포털 15012690](https://www.data.go.kr/data/15012690/openapi.do) · 인증키 필요 | 날짜, 공휴일명, 공휴일 여부 (2025~2027년, 대체공휴일 포함) |

- 처음에는 국민권익위원회 민원처리예외일 파일을 썼지만, 2024년만 들어 있어 4일차(12/2)에 특일 정보 API로 바꿨다. ([결정 기록](docs/DECISIONS.md) 4일차(2))

- "새올"은 지자체가 실제로 쓰는 행정 업무 시스템이다. 즉 **업무 시스템에서 나온 처리 기록**을 다룬다.

## 범위
- 민원사무 또는 처리부서 2개 · 시민용 안내 화면 1개 (운영자 화면은 여유가 있을 때)
- 하지 않는 것: 실제 사용자 모집, 로그인·권한, 실시간 수집, 배포 자동화

## 용어 정의
| 용어 | 뜻 |
|---|---|
| 처리 | 처리일자가 기록됐다는 뜻. **민원인이 만족할 만큼 해결됐다는 뜻은 아님** |
| 기한 내 처리 | `처리일자 <= 처리예정일자` |
| 기한 초과 | 처리일자가 처리예정일자보다 늦음, 또는 처리일자 없이 데이터기준일자가 처리예정일자를 지남 |
| 관찰 불가 | 처리일자가 없고 처리예정일자가 데이터기준일자 이후 → 학습·평가에서 제외 |
| 근무일 | 토요일·일요일과 공휴일(대체공휴일 포함)을 뺀 날 |
| 접수 시점 정보 | 민원사무명, 민원구분, 처리부서, 접수 요일·월, 처리예정일까지의 근무일 수 등 **접수 순간에 이미 알 수 있는 값만** 사용 |

## 구조
```
analysis/   데이터 정리·적재 스크립트, SQL, 노트북 (Python · DuckDB)
data/       원본·가공 데이터 (git에 올리지 않음)
db/         PostgreSQL 테이블 정의 (schema.sql)
backend/    Spring Boot API
frontend/   React 화면 (Vite · TypeScript)
docs/       계획, 결정 기록, 매일 한 줄 기록
```

## 시작하기
```bash
# 0. .env.example 을 .env 로 복사하고 DB 비밀번호와 공휴일 API 인증키를 채운다
pip install -r analysis/requirements.txt

# 1. 분석 데이터 만들기 (data/README.md 대로 민원 CSV를 data/raw/ 에 넣은 뒤)
python analysis/scripts/fetch_holidays.py
python analysis/scripts/prepare_data.py
python analysis/scripts/run_sql.py analysis/sql/01_overview.sql

# 2. DB 띄우고 테이블 만들고 넣기
docker compose up -d
docker exec -i yongin-db psql -U yongin -d yongin < db/schema.sql
python analysis/scripts/load_db.py
```
```bash
# 3. 백엔드 켜기: IntelliJ에서 backend/ 를 열고 MinwonApplication 실행 (http://localhost:8080)

# 4. 화면 켜기
cd frontend
nvm use && npm install
npm run dev    # http://localhost:5173
```
자세한 내용은 [backend/README.md](backend/README.md), [frontend/README.md](frontend/README.md)를 본다.

## 화면
민원사무와 접수일을 고르면, 비슷한 민원이 실제로 걸린 기간으로 "보통 언제쯤 끝나는지"를 날짜로 보여 준다.
- 신청 전이면 접수일을 오늘로 두고, 이미 접수했으면 접수일을 바꾼다. 이미 접수한 경우에는 지금 보통 기간 안인지, 늦어지고 있는지도 보여 준다.
- 처리 날짜를 약속하지 않는다. 4건 중 1건은 안내한 날짜보다 늦게 끝났다는 것도 함께 알린다.
- 화면에서 무엇을 보여 주고 무엇을 뺐는지는 [결정 기록](docs/DECISIONS.md) 5일차(3)에 있다.

## 기록
- [일정 계획](docs/PLAN.md)
- [결정 기록](docs/DECISIONS.md): 관찰 → 해석 → 판단 → 설계 → 검증
- [매일 한 줄](docs/DAILY_LOG.md)
- [배운 것](docs/LEARNING.md)
