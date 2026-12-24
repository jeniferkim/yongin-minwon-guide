"""db/guide_survey.csv(조사 표) → db/guide.sql(service_guide 채우기)

조사 표가 원본이고, guide.sql은 이 스크립트가 만든다. 안내 문구를 고칠 때는 CSV를 고치고 다시 실행한다.
실행: python analysis/scripts/build_guide_sql.py

넣는 조건 (7일차(4)·(5)·(7)):
- is_waiting = Y: 신청하고 결과를 기다리는 민원
- legal_confirmed = Y: 법정 처리기간을 정부24나 법령 원문으로 확인함 (데이터로 추정한 값은 넣지 않는다)
- 화면에 필요한 열(code, display_name, process_steps, legal_days, contact)이 모두 채워짐
"""
import csv
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = ROOT / "db" / "guide_survey.csv"
OUT = ROOT / "db" / "guide.sql"
REQUIRED = ["code", "display_name", "process_steps", "legal_days", "contact", "wait_type"]


def q(text: str) -> str:
    """SQL 문자열: 작은따옴표는 두 번 써서 이스케이프한다."""
    return "'" + text.replace("'", "''") + "'"


def main() -> None:
    rows = list(csv.DictReader(SRC.open(encoding="utf-8")))
    picked, skipped = [], []
    for r in rows:
        missing = [c for c in REQUIRED if not r[c].strip()]
        if r["is_waiting"] == "N":
            skipped.append((r["service_name"], "기다리는 민원이 아님"))
        elif r["is_waiting"] != "Y" or r["legal_confirmed"] != "Y":
            # 처리예정일이 흩어짐 / 유형마다 기간이 다름 / 원문을 못 찾음 (이유는 CSV의 memo, 7일차(7))
            skipped.append((r["service_name"], "법정 처리기간을 하나로 정하지 못함"))
        elif missing:
            skipped.append((r["service_name"], "빈 열: " + ", ".join(missing)))
        else:
            picked.append(r)

    values = ",\n".join(
        "    ({}, {}, {}, {}, {}, {}, {}, {})".format(
            q(r["code"]), q(r["service_name"]), q(r["display_name"]), q(r["process_steps"]),
            int(r["legal_days"]), q(r["contact"]), q(r["extension_ok"]), q(r["wait_type"]),
        )
        for r in picked
    )
    sql = f"""/* service_guide 채우기
    이 파일은 analysis/scripts/build_guide_sql.py가 db/guide_survey.csv에서 만든다. 직접 고치지 말고 CSV를 고친다.
    사람이 확인해서 채우는 테이블 (출처와 확인일은 CSV의 source_url, checked_date)
*/

truncate service_guide;

insert into service_guide (code, service_name, display_name, process_steps, legal_days, contact, extension_ok, wait_type)
values
{values};
"""
    OUT.write_text(sql, encoding="utf-8")
    print(f"guide.sql: {len(picked)}종을 넣음")
    for name, why in skipped:
        print(f"  제외: {name} ({why})")


if __name__ == "__main__":
    main()
