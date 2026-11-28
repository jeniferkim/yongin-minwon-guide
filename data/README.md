# data

이 폴더의 데이터는 git에 올리지 않는다. 아래 두 파일을 공공데이터포털에서 직접 내려받아 `raw/`에 넣는다.

| 저장할 이름 | 데이터 |
|---|---|
| `raw/yongin_minwon.csv` | [경기도 용인시_새올민원 처리 현황](https://www.data.go.kr/data/15133507/fileData.do) |
| `raw/holidays.csv` | [국민권익위원회_국민신문고 민원처리예외일 정보](https://www.data.go.kr/data/15152329/fileData.do) |

- 공공데이터포털 CSV는 CP949(EUC-KR)인 경우가 많다. `analysis/scripts/prepare_data.py`가 인코딩을 확인해 UTF-8 parquet로 바꾼다.
- `processed/`: 날짜 변환·라벨·근무일 계산을 마친 데이터
- 출처 표기: 경기도 용인시, 국민권익위원회 (공공데이터포털)
