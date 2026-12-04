"""개인정보 수집 · 이용 동의.

로그인(= 처음이면 가입)한 사람이 어느 판의 동의서에 동의했는지 profiles 에 적고,
지금 판에 동의하지 않은 사람은 찜 · 일정 저장을 하지 못하게 합니다.
처리방침 글을 고치면 VERSION 을 올립니다. 그러면 모두에게 다시 동의를 묻습니다(화면이 /me 의 consented 를 봄).
"""

VERSION = "2026-12-04"

# 화면의 체크 상자 이름. 셋 모두 [필수]입니다.
REQUIRED = ("collect", "age", "policy")


class ConsentError(ValueError):
    """동의서 판이 다르거나 필수 항목이 빠졌을 때."""


def check(version: str, agreed: list[str]) -> None:
    if version != VERSION:
        raise ConsentError("동의서가 새로 바뀌었어요. 화면을 새로 고친 뒤 다시 동의해 주세요.")
    missing = [name for name in REQUIRED if name not in agreed]
    if missing:
        raise ConsentError("필수 항목에 모두 동의해야 해요: " + ", ".join(missing))


def has_consent(repo, user_id: str) -> bool:
    return repo.consent_version(user_id) == VERSION
