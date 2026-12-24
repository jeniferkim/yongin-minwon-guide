"""data/processed/의 parquet를 PostgreSQL의 minwon, holidays 테이블에 넣는다.

실행 (저장소 루트에서, DB가 켜져 있어야 함):
    python analysis/scripts/load_db.py

다시 실행해도 같은 결과가 되도록, 넣기 전에 두 테이블을 비운다.
"""

import csv
from pathlib import Path

import pandas as pd
import psycopg

ROOT = Path(__file__).resolve().parents[2]
PROCESSED = ROOT / "data" / "processed"

# 넣을 민원: 조사 표(db/guide_survey.csv)에 있는 민원 중 "기다리는 민원이 아님"(is_waiting = N)을 뺀 것 (7일차(4))
# 처음에는 2종을 여기에 직접 적었다. 범위를 넓히면서 조사 표를 원본으로 삼았다.
with (ROOT / "db" / "guide_survey.csv").open(encoding="utf-8") as f:
    SERVICES = [r["service_name"] for r in csv.DictReader(f) if r["is_waiting"] != "N"]
# minwon 테이블의 열 (id는 DB가 자동으로 붙이므로 빼고)
COLUMNS = [
    "service_name", "received_date", "processed_date", "due_date",
    "department", "bd_to_process", "bd_allowed",
]


def read_env() -> dict:
    """저장소 루트의 .env를 읽어 {'DB_USER': ..., 'DB_PASSWORD': ...}로 돌려준다."""
    env = {}
    for line in (ROOT / ".env").read_text().splitlines():
        if "=" in line and not line.startswith("#"):
            key, value = line.split("=", 1)
            env[key.strip()] = value.strip()
    return env


def main() -> None:
    # 1. 읽기
    df = pd.read_parquet(PROCESSED / "minwon.parquet")

    # 2. 거르기: 2~4일차 SQL의 where와 같은 조건
    keep = (
        ~df["category"].isin(['즉결제증명', '즉결기타'])
            & (df["result"] == "해결")
            & (df["received_date"] <= df["processed_date"])
            & df["service_name"].isin(SERVICES)
    )
    df = df.loc[keep, COLUMNS].copy()

    # 3. 모양 맞추기: 날짜는 시각 없이 날짜만, 근무일은 정수로
    for c in ["received_date", "processed_date", "due_date"]:
        df[c] = df[c].dt.date
    for c in ["bd_to_process", "bd_allowed"]:
        df[c] = df[c].astype(int)
    holidays = pd.read_parquet(PROCESSED / "holidays.parquet")["holiday"].dt.date

    # 4. 접속
    env = read_env()
    with psycopg.connect(
        host="localhost", port=5433, dbname="yongin",
        user=env["DB_USER"], password=env["DB_PASSWORD"],
    ) as conn:
        with conn.cursor() as cur:
            # 5. 비우고 넣기
            cur.execute("truncate minwon restart identity")  # id 번호도 1부터 다시
            cur.execute("truncate holidays")
            cur.executemany(
                f"insert into minwon ({', '.join(COLUMNS)}) "
                f"values ({', '.join(['%s'] * len(COLUMNS))})",
                list(df.itertuples(index=False, name=None)),
            )
            cur.executemany(
                "insert into holidays (holiday_date) values (%s)",
                [(d,) for d in holidays],
            )

            # 확인: 기존 2종은 2·3일차 숫자(3,693 / 662)와 같은지
            cur.execute(
                "select service_name, count(*) from minwon "
                "group by service_name order by 2 desc"
            )
            for name, n in cur.fetchall():
                print(f"minwon   {n:>6,}  {name}")
            cur.execute("select count(*) from holidays")
            print(f"holidays {cur.fetchone()[0]:>6,}")


if __name__ == "__main__":
    main()