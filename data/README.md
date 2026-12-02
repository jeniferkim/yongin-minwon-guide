# data

이 폴더의 데이터는 git에 올리지 않는다.

| 저장할 이름 | 데이터 | 받는 방법 |
|---|---|---|
| `raw/yongin_minwon.csv` | [경기도 용인시_새올민원 처리 현황](https://www.data.go.kr/data/15133507/fileData.do) | 공공데이터포털에서 직접 내려받기 |
| `raw/holidays_api.csv` | [한국천문연구원_특일 정보](https://www.data.go.kr/data/15012690/openapi.do) | `python analysis/scripts/fetch_holidays.py` (`.env`의 `HOLIDAY_API_KEY` 필요) |

- 공공데이터포털 CSV는 CP949(EUC-KR)인 경우가 많다. `analysis/scripts/prepare_data.py`가 인코딩을 확인해 UTF-8 parquet로 바꾼다.
- `processed/`: 날짜 변환·라벨·근무일 계산을 마친 데이터
- 예전에 쓰던 `raw/holidays.csv`(국민권익위원회 민원처리예외일)는 2024년만 들어 있어 더 이상 쓰지 않는다.
- 출처 표기: 경기도 용인시, 한국천문연구원 (공공데이터포털)
