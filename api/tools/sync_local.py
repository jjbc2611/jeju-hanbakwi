"""제주 술 · 특산품 도감의 샘플 자료를 DB 표로 옮깁니다.

  python -m tools.sync_local              api/data/topic_local.json 의 여섯 목록을 DB 에 넣기
  python -m tools.sync_local --dry-run    DB 에 넣지 않고 몇 줄인지만 보기

먼저 supabase/migrations/005_local_guide.sql · 006_local_more.sql 로 표를 만들어 두어야 합니다.
같은 id 는 덮어쓰므로 여러 번 실행해도 안전합니다. 파일에서 지운 줄은 DB 에서 지워지지 않습니다.
술을 더할 때는 파일에 한 줄 더하고 이 도구를 다시 실행하거나, DB 의 local_drinks 표에 바로 넣습니다.
"""

import argparse
import sys
from pathlib import Path

# python -m tools.sync_local 로 실행하면 api 폴더가 import 경로에 들어갑니다.
sys.path.insert(0, str(Path(__file__).parent.parent))

from constants import LOCAL_TABLES  # noqa: E402
from services.topics import load_data  # noqa: E402


def to_rows(data: dict) -> dict[str, list[dict]]:
    """파일의 목록 → 표에 넣을 줄. 파일에 적힌 차례를 sort 로 남깁니다(화면이 이 차례대로 보여 줍니다)."""
    return {name: [{**row, "sort": index} for index, row in enumerate(data[name], start=1)] for name in LOCAL_TABLES}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--dry-run", action="store_true", help="DB 에 넣지 않고 줄 수만 봅니다")
    args = parser.parse_args()

    rows = to_rows(load_data("topic_local.json"))
    for name, items in rows.items():
        print(f"- {name}: {len(items)}줄 → {LOCAL_TABLES[name]}")
    if args.dry_run:
        print("(--dry-run: DB 에 넣지 않았습니다)")
        return 0

    from repo import get_repo  # DB 설정이 없어도 --dry-run 은 돌 수 있게 여기서 불러옵니다

    repo = get_repo()
    total = sum(repo.upsert_local(name, items) for name, items in rows.items())
    print(f"DB 에 {total}줄을 넣었습니다(이미 있던 id 는 새 값으로 고침).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
