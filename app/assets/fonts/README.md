# 글꼴

Pretendard (Regular · Bold) — Copyright (c) 2021 Kil Hyung-jin
SIL Open Font License 1.1 로 배포되는 글꼴입니다. https://github.com/orioncactus/pretendard

앱에 글꼴을 함께 넣는 이유: 웹으로 실행할 때 한글 글꼴이 늦게 내려오면
첫 화면의 칩·버튼 너비가 잘못 계산되어 글자가 잘립니다.

Noto Serif KR (SemiBold · Bold) — Copyright 2017 Google LLC, Adobe
SIL Open Font License 1.1 로 배포되는 글꼴입니다. https://fonts.google.com/noto/specimen/Noto+Serif+KR

웹의 명조체(font-serif)와 같게 보이려고 넣었습니다. 원본(가변 글꼴, 24MB)이 너무 커서
600 · 700 두 굵기만 떼어 내고 자주 쓰는 한글 2,350자(KS X 1001) · 영문 · 숫자 · 문장 부호만 남겼습니다(각 1.5MB 쯤).
이 밖의 글자가 오면 Pretendard 로 대신 그려집니다(theme.dart 의 serifStyle 이 Pretendard 를 받침 글꼴로 둡니다).
