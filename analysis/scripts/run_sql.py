"""DuckDB CLI 없이 SQL 파일을 실행한다. 저장소 루트에서 실행.

    python analysis/scripts/run_sql.py analysis/sql/01_overview.sql
"""

import re
import sys

import duckdb


def main() -> None:
    if len(sys.argv) != 2:
        raise SystemExit("사용법: python analysis/scripts/run_sql.py <sql 파일>")
    sql = open(sys.argv[1], encoding="utf-8").read()
    con = duckdb.connect()
    for stmt in sql.split(";"):
        body = re.sub(r"--.*", "", stmt).strip()
        if not body:
            continue
        comments = [l.strip() for l in stmt.splitlines() if l.strip().startswith("--")]
        if comments:
            print("\n" + "\n".join(comments))
        rel = con.sql(stmt)
        # CREATE VIEW, SET 같은 문장은 결과 표가 없으므로 출력하지 않는다
        if rel is not None and not re.match(r"(?is)\s*(create|set|drop)\b", body):
            rel.show(max_rows=40)


if __name__ == "__main__":
    main()
