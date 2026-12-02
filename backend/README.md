# backend

Spring Boot 4.2 · Java 21 · Gradle (Groovy)
- 의존성: Spring Web(webmvc), Spring Data JPA, PostgreSQL Driver, Validation
- 판단 포인트는 docs/PLAN.md "백엔드에서 직접 판단해 볼 것" 참고

## 실행
1. 저장소 루트에서 DB를 띄운다: `docker compose up -d` (PostgreSQL 16, 포트 5433)
2. IntelliJ에서 `backend/` 폴더를 열고 `MinwonApplication`을 실행한다.

DB 접속 정보는 `src/main/resources/application.yaml`이 저장소 루트의 `.env`(`DB_USER`, `DB_PASSWORD`)를 읽어서 쓴다. 비밀번호는 이 폴더에 적지 않는다.

## 테이블
테이블은 JPA가 만들지 않고 `db/schema.sql`로 직접 만든다. Python 적재 스크립트(`analysis/scripts/load_db.py`)와 같은 테이블을 쓰기 때문이다.
