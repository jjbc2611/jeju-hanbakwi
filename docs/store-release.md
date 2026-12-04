# 스토어에 앱 올리기 — 구글 플레이 · 앱 스토어

Flutter 로 만든 앱(`app/`)은 같은 코드로 안드로이드(구글 플레이)와 iOS(앱 스토어)에 올릴 수 있습니다. 다만 두 스토어 모두 **개발자 등록(돈) · 심사 · 개인정보 처리방침 주소**가 필요합니다. 이 문서는 학습용 정리이며, 비용과 조건은 자주 바뀌므로 올리기 전에 아래 "공식 안내"를 꼭 다시 확인합니다. (작성 2026-12-04)

## 한눈에 비교

| | 구글 플레이 (안드로이드) | 앱 스토어 (iOS) |
|---|---|---|
| 개발자 등록 | Google Play Console 계정, **한 번 US$25** | Apple Developer Program, **해마다 US$99** (한국 129,000원) |
| 만들 수 있는 PC | Windows · Mac · Linux | **Mac 만** (Xcode 필요) |
| 올리는 파일 | `.aab` (Android App Bundle) | `.ipa` (Xcode · Transporter 로 업로드) |
| 개인 계정의 첫 출시 | 2023-11-13 뒤에 만든 개인 계정은 **테스터 12명 이상이 14일 동안 비공개 테스트**를 이어서 해야 프로덕션 신청 가능 | TestFlight 테스트는 선택, 바로 심사 제출 가능 |
| 빌드 조건 | 정해진 대상 API 수준(targetSdk) 이상 — Flutter 최신판 기본값을 쓰면 맞음 | 2026-04-28 부터 Xcode 26 · iOS 26 SDK 이상으로 빌드 |
| 심사 | 보통 수 시간 ~ 며칠 | 보통 1 ~ 2일 |
| 꼭 필요한 것 | 개인정보 처리방침 주소, 데이터 보안 양식, 콘텐츠 등급 설문, 대상 연령 | 개인정보 처리방침 주소, 앱 개인정보(영양 성분표), 연령 등급 |

> 이 앱은 술을 다루므로 두 스토어 모두 **연령 등급을 높게(성인 · 술 관련 내용 있음)** 답해야 하고, 술 판매 기능은 넣지 않습니다(구매처는 바깥 링크).

## 공통 준비 (이 저장소에서 한 것)

| 무엇 | 어디 |
|---|---|
| 앱 이름 · 아이디 | `com.goldmagnet.jeju_hanbakwi` (`app/android/app/build.gradle.kts`). 스토어에 한 번 올리면 바꿀 수 없으니, 내 것으로 바꾸려면 **처음 올리기 전에** 바꿉니다 |
| 버전 | `app/pubspec.yaml` 의 `version: 1.0.0+1` — `+` 뒤 숫자(빌드 번호)는 올릴 때마다 1씩 올립니다 |
| 개인정보 처리방침 주소 | 배포된 웹의 `/privacy` 페이지 (스토어 등록 화면에 이 주소를 넣음) |
| 출시용 서명 | `app/android/key.properties` 가 있으면 그 키로, 없으면 디버그 키로 서명하도록 해 둠 |
| 서버 주소 | 빌드할 때 `--dart-define=API_URL=https://jeju-hanbakwi-api-ten.vercel.app` 로 배포 서버를 넣음 (`localhost` 로 올리면 다른 사람 폰에서 안 됨) |

## 구글 플레이에 올리기 (Windows 에서 가능)

### 1. 업로드 키 만들기 (처음 한 번)

```powershell
keytool -genkey -v -keystore $env:USERPROFILE\upload-keystore.jks -keyalg RSA -keysize 2048 -validity 10000 -alias upload
```

- `keytool` 이 없다고 나오면 Android Studio 에 들어 있는 것을 씁니다: `& "C:\Program Files\Android\Android Studio\jbr\bin\keytool.exe" ...`
- 만든 `.jks` 파일과 비밀번호는 **잃어버리면 안 되고, git 에 올리면 안 됩니다.** 저장소 밖에 두고 따로 보관합니다.

### 2. 키를 빌드에 알려 주기

`app/android/key.properties.example` 을 `app/android/key.properties` 로 복사해 비밀번호와 `.jks` 경로를 채웁니다. (`key.properties` · `*.jks` 는 이미 `.gitignore` 에 있습니다)

### 3. 올릴 파일(.aab) 만들기

```powershell
cd app
flutter build appbundle --release --dart-define=API_URL=https://jeju-hanbakwi-api-ten.vercel.app --dart-define=WEB_URL=https://jeju-hanbakwi-sand.vercel.app --dart-define=SUPABASE_URL=<공개 주소> --dart-define=SUPABASE_ANON_KEY=<공개 anon 키>
```

결과: `app/build/app/outputs/bundle/release/app-release.aab`

### 4. Play Console 에서

1. <https://play.google.com/console> 에서 개발자 계정 만들기 — 본인 확인(신분증), 등록비 US$25, 연락처 확인
2. **앱 만들기** → 이름 · 기본 언어(한국어) · 앱/게임 · 무료
3. **앱 콘텐츠** 채우기: 개인정보처리방침 주소, 광고 없음, 앱 액세스(로그인이 필요한 기능이 있으면 심사용 안내), 콘텐츠 등급 설문(술 관련 내용 있음), 타겟층(만 18세 이상), 데이터 보안(이메일 · 이름 수집 — 로그인용, 암호화 전송, 삭제 요청 가능)
4. **스토어 등록정보**: 짧은 설명 · 긴 설명, 아이콘 512×512, 그래픽 이미지 1024×500, 휴대폰 스크린샷 2장 이상
5. **테스트 → 비공개 테스트**에 `.aab` 올리기 → 테스터 12명 이상(구글 계정 이메일) 초대 → 14일 동안 유지
6. 14일 뒤 **프로덕션 액세스 신청** → 프로덕션 트랙에 출시 → 심사

## 앱 스토어에 올리기 (Mac 필요)

이 저장소에는 아직 `app/ios` 폴더가 없습니다. Mac 에서 아래 순서로 만듭니다.

1. Mac 에 Xcode(앱 스토어) · CocoaPods 설치, `flutter doctor` 로 iOS 항목 확인
2. `cd app` → `flutter create --platforms=ios .` 로 iOS 폴더 만들기
3. <https://developer.apple.com/programs/> 에서 Apple Developer Program 가입(해마다 US$99, Apple 계정 2단계 인증 필요)
4. Xcode 로 `ios/Runner.xcworkspace` 열기 → Signing & Capabilities 에서 Team 고르기, Bundle Identifier 정하기
5. 로그인 돌아오는 주소(`com.goldmagnet.jejuhanbakwi://login-callback`)를 `ios/Runner/Info.plist` 의 URL Types 에 넣기
6. `flutter build ipa --dart-define=API_URL=https://jeju-hanbakwi-api-ten.vercel.app ...` → `build/ios/ipa/*.ipa`
7. <https://appstoreconnect.apple.com> 에서 새 앱 만들기 → Transporter 앱이나 Xcode 로 `.ipa` 업로드
8. 앱 개인정보(수집하는 데이터), 연령 등급(술 관련), 스크린샷(6.9인치 등), 개인정보 처리방침 주소 넣고 **심사 제출**

> 구글 로그인을 넣은 앱은 앱 스토어 규정상 **Sign in with Apple** 도 함께 넣으라는 요구를 받을 수 있습니다. 심사 전에 확인합니다.

## 막힐 때

| 증상 | 확인할 것 |
|---|---|
| "debug 키로 서명됨" 으로 업로드 거절 | `app/android/key.properties` 가 있는지, 경로 · 비밀번호가 맞는지 |
| "이미 사용 중인 버전 코드" | `pubspec.yaml` 의 `+` 뒤 숫자를 올리고 다시 빌드 |
| 대상 API 수준이 낮다는 경고 | `flutter upgrade` 뒤 다시 빌드 (`targetSdk = flutter.targetSdkVersion`) |
| 설치한 앱에서 자료가 안 나옴 | 빌드할 때 `API_URL` 을 배포 서버 주소로 넣었는지 |

## 공식 안내

- 구글 플레이 — 새 개인 계정의 테스트 요건: <https://support.google.com/googleplay/android-developer/answer/14151465>
- 구글 플레이 — 대상 API 수준: <https://developer.android.com/google/play/requirements/target-sdk>
- Flutter — 안드로이드 출시: <https://docs.flutter.dev/deployment/android>
- Flutter — iOS 출시: <https://docs.flutter.dev/deployment/ios>
- Apple — SDK 최소 요건: <https://developer.apple.com/news/upcoming-requirements/>
- Apple — 개발자 프로그램: <https://developer.apple.com/programs/>
