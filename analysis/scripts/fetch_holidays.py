"""한국천문연구원 특일 정보 API에서 공휴일을 받아 data/raw/holidays_api.csv로 저장한다.

실행 (저장소 루트에서):
    python analysis/scripts/fetch_holidays.py

필요한 것: 저장소 루트 .env 의 HOLIDAY_API_KEY (공공데이터포털 일반 인증키)
"""

import json
import urllib.parse
import urllib.request
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "data" / "raw" / "holidays_api.csv"

ENDPOINT = "https://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo"
# 민원 데이터(2025-08 ~ 2026-08) + 6일차 '오늘 + N근무일' 계산에 쓸 내년까지
YEARS = [2025, 2026, 2027]


def read_env() -> dict:
    env = {}
    for line in (ROOT / ".env").read_text().splitlines():
        if "=" in line and not line.startswith("#"):
            key, value = line.split("=", 1)
            env[key.strip()] = value.strip()
    return env


def fetch_year(year: int, key: str) -> list[dict]:
    """한 해의 공휴일 목록을 받아 온다."""
    query = urllib.parse.urlencode({
        "serviceKey": key,
        "solYear": year,
        "numOfRows": 100,   # 한 해 공휴일은 100개를 넘지 않음
        "_type": "json",    # 기본은 XML이라 JSON으로 달라고 요청
    })
    with urllib.request.urlopen(f"{ENDPOINT}?{query}", timeout=20) as res:
        data = json.loads(res.read())

    header = data["response"]["header"]
    if header["resultCode"] != "00":
        raise SystemExit(f"{year}년 요청 실패: {header['resultMsg']}")

    items = data["response"]["body"]["items"]
    if not items:
        return []
    item = items["item"]
    # 결과가 1건이면 목록이 아니라 하나짜리로 오므로 목록으로 맞춘다
    return [item] if isinstance(item, dict) else item


def main() -> None:
    key = read_env()["HOLIDAY_API_KEY"]
    rows = []
    for year in YEARS:
        items = fetch_year(year, key)
        print(f"{year}: {len(items)}건")
        for it in items:
            if it["isHoliday"] == "Y":
                rows.append({"holiday": str(it["locdate"]), "name": it["dateName"]})

    # 같은 날에 이름이 두 개인 경우(예: 추석과 대체공휴일)가 있어 날짜 기준으로 하나만 남긴다
    df = pd.DataFrame(rows).drop_duplicates("holiday").sort_values("holiday")
    df.to_csv(OUT, index=False)
    print(f"saved → {OUT} ({len(df)}건)")


if __name__ == "__main__":
    main()