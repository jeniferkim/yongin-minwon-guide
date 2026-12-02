"""용인시 새올민원 CSV와 공휴일(특일 정보 API로 받은 holidays_api.csv)을 정리해 data/processed/ 에 parquet로 저장한다.

실행:
    python analysis/scripts/prepare_data.py

하는 일
1. 인코딩 확인(UTF-8 / CP949)과 열 이름 영문화
2. 날짜 변환 (형식이 섞여 있어도 처리, 실패한 값은 개수를 출력)
3. 근무일 계산: 토·일 + 공휴일(대체공휴일 포함) 제외
4. 라벨: on_time / late / unobservable

1일차 첫 확인: 아래 COLUMNS의 한글 열 이름이 실제 파일과 같은지 본다.
"""

from pathlib import Path

import numpy as np
import pandas as pd

ROOT = Path(__file__).resolve().parents[2]
RAW = ROOT / "data" / "raw"
OUT = ROOT / "data" / "processed"

COLUMNS = {
    "접수일자": "received_date",
    "민원사무명": "service_name",
    "민원구분": "category",
    "처리결과": "result",
    "처리일자": "processed_date",
    "처리예정일자": "due_date",
    "처리부서": "department",
    "데이터기준일자": "as_of_date",
}
DATE_COLS = ["received_date", "processed_date", "due_date", "as_of_date"]


def read_csv(path: Path) -> pd.DataFrame:
    for enc in ("utf-8-sig", "cp949"):
        try:
            df = pd.read_csv(path, encoding=enc, dtype=str)
            print(f"[{path.name}] encoding={enc}, rows={len(df):,}")
            return df
        except UnicodeDecodeError:
            continue
    raise SystemExit(f"{path} 인코딩을 읽지 못했습니다.")


def to_date(s: pd.Series) -> pd.Series:
    s = s.astype("string").str.strip()
    digits = s.str.fullmatch(r"\d{8}", na=False)
    out = pd.Series(pd.NaT, index=s.index, dtype="datetime64[ns]")
    out[digits] = pd.to_datetime(s[digits], format="%Y%m%d", errors="coerce")
    out[~digits] = pd.to_datetime(s[~digits], errors="coerce", format="mixed")
    return out.dt.normalize()


def load_holidays() -> np.ndarray:
    path = RAW / "holidays_api.csv"
    if not path.exists():
        print("! holidays_api.csv 없음 → fetch_holidays.py를 먼저 실행하세요. 지금은 주말만 빼고 계산합니다.")
        return np.array([], dtype="datetime64[D]")
    hol = pd.read_csv(path, dtype=str)
    dates = to_date(hol["holiday"]).dropna().drop_duplicates().sort_values()
    print(f"  공휴일 {len(dates)}건 ({dates.min().date()} ~ {dates.max().date()})")
    OUT.mkdir(parents=True, exist_ok=True)
    pd.DataFrame({"holiday": dates}).to_parquet(OUT / "holidays.parquet", index=False)
    return dates.values.astype("datetime64[D]")


def business_days(start: pd.Series, end: pd.Series, holidays: np.ndarray) -> pd.Series:
    """start 다음 근무일부터 end까지의 근무일 수 (같은 날 처리 = 0)."""
    mask = start.notna() & end.notna()
    out = pd.Series(np.nan, index=start.index)
    s = start[mask].values.astype("datetime64[D]")
    e = end[mask].values.astype("datetime64[D]")
    out[mask] = np.busday_count(s + 1, e + 1, holidays=holidays)
    return out


def main() -> None:
    src = RAW / "yongin_minwon.csv"
    if not src.exists():
        raise SystemExit(f"{src} 가 없습니다. data/README.md 를 보고 내려받으세요.")

    df = read_csv(src)
    missing = [k for k in COLUMNS if k not in df.columns]
    if missing:
        print("! 예상과 다른 열 이름:", missing)
        print("  실제 열:", list(df.columns))
    df = df.rename(columns=COLUMNS)

    for c in DATE_COLS:
        if c in df:
            raw_notna = df[c].notna().sum()
            df[c] = to_date(df[c])
            failed = raw_notna - df[c].notna().sum()
            if failed:
                print(f"! {c}: 날짜 변환 실패 {failed:,}건")

    holidays = load_holidays()
    as_of = df["as_of_date"].max() if "as_of_date" in df else pd.Timestamp.today().normalize()
    print(f"데이터 기준일(as_of): {as_of.date() if pd.notna(as_of) else 'unknown'}")

    df["bd_to_process"] = business_days(df["received_date"], df["processed_date"], holidays)
    df["bd_allowed"] = business_days(df["received_date"], df["due_date"], holidays)

    processed = df["processed_date"].notna()
    df["label"] = np.select(
        [
            processed & (df["processed_date"] <= df["due_date"]),
            processed & (df["processed_date"] > df["due_date"]),
            ~processed & (df["due_date"] < as_of),
        ],
        ["on_time", "late", "late"],
        default="unobservable",
    )

    print("\n라벨 분포:")
    print(df["label"].value_counts(dropna=False).to_string())
    print("\n접수일 범위:", df["received_date"].min(), "~", df["received_date"].max())
    print("이상치(처리일 < 접수일):", int((df["processed_date"] < df["received_date"]).sum()))

    OUT.mkdir(parents=True, exist_ok=True)
    df.to_parquet(OUT / "minwon.parquet", index=False)
    print(f"\nsaved → {OUT / 'minwon.parquet'}")


if __name__ == "__main__":
    main()
