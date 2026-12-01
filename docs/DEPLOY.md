# 배포 설정 — 처음 한 번만

푸시할 때마다 GitHub Actions가 내 Google 계정의 Apps Script 웹앱을 자동으로 갱신하게 만드는 절차입니다(결정 015).
**폰만으로 할 수 있습니다.** 컴퓨터가 있으면 1·2단계를 컴퓨터 터미널에서 해도 똑같습니다.

필요한 것: Google 계정, 이 GitHub 저장소의 관리 권한. 약 15분.

---

## 0. Apps Script API 켜기

1. 폰 브라우저에서 <https://script.google.com/home/usersettings> 를 엽니다(내 Google 계정으로 로그인).
2. **Google Apps Script API** 를 **사용**으로 바꿉니다.

이걸 켜야 GitHub가 내 대신 코드를 올릴 수 있습니다.

## 1. Cloud Shell에서 로그인하고 프로젝트 만들기

Cloud Shell은 브라우저 안에서 돌아가는 Google의 무료 터미널입니다. 내 계정으로만 열립니다.

1. 폰 브라우저에서 <https://shell.cloud.google.com> 을 엽니다. (처음이면 약관 동의)
2. 아래 줄을 한 줄씩 붙여넣고 실행합니다.

```bash
mkdir -p word-diary && cd word-diary
npx -y @google/clasp@3.4.1 login --no-localhost
```

3. 화면에 나온 주소를 눌러 Google 로그인 → **허용**. 마지막에 열리는 페이지(접속이 안 된다고 나와도 정상)의
   **주소창 전체**를 복사해 Cloud Shell에 붙여넣고 엔터.
4. 빈 Apps Script 프로젝트를 만듭니다.

```bash
npx -y @google/clasp@3.4.1 create --type standalone --title "말 일기"
```

Cloud Shell 창은 닫지 말고 두세요. 4단계에서 다시 씁니다.

## 2. 비밀 확인하기

Cloud Shell에서 아래를 실행해 값을 봅니다. **이 값들은 아무 데도(채팅·이슈·커밋) 붙여넣지 마세요.** GitHub Secrets에만 넣습니다.

| 이름 | 확인 방법 | 무엇인가 |
|---|---|---|
| `CLASPRC_JSON` | `cat ~/.clasprc.json` 의 **전체 내용** | 내 Google 계정으로 코드를 올릴 수 있는 열쇠. 가장 조심할 값 |
| `SCRIPT_ID` | `cat .clasp.json` 의 `scriptId` 값 | 방금 만든 Apps Script 프로젝트 |

## 3. GitHub에 비밀 등록하고 코드 올리기

1. 폰 브라우저로 저장소 → **Settings → Secrets and variables → Actions → New repository secret**.
2. 위 표의 이름 그대로 두 개(`CLASPRC_JSON`, `SCRIPT_ID`)를 만듭니다.
3. 저장소 **Actions → Deploy → Run workflow**. 초록색으로 끝나면 코드가 내 Apps Script 프로젝트에 올라간 것입니다.

이 저장소는 공개지만 Secrets는 공개되지 않습니다. 다른 사람이 보낸 PR에는 전달되지 않고, 배포 로그에도 값이 찍히지 않게 해 두었습니다.

## 4. 웹앱 주소 만들기

1. Cloud Shell(1단계의 `word-diary` 폴더)에서 올라간 코드로 첫 배포를 만듭니다.

```bash
npx -y @google/clasp@3.4.1 create-deployment --description "first"
npx -y @google/clasp@3.4.1 list-deployments
```

2. 목록에서 `@HEAD`가 **아닌** 줄의 ID를 GitHub Secrets에 `DEPLOYMENT_ID`로 등록합니다.
   이제부터 푸시할 때마다 이 주소가 새 코드로 갱신됩니다.
3. 웹앱 주소는 `https://script.google.com/macros/s/<DEPLOYMENT_ID>/exec` 입니다.

## 5. 확인하기

1. 폰에서 그 주소를 열고 → 권한 허용(처음 한 번, "확인되지 않은 앱" 경고가 나오면 **고급 → 이동**: 내가 만든 내 스크립트라 그렇습니다)
   → **일기장 준비하기**. 내 Drive에 `Word Diary` 폴더와 시트가 생기면 끝입니다.
2. 홈 화면에 추가: Safari 공유 버튼 → **홈 화면에 추가**.

웹앱은 **나만** 열 수 있게 설정되어 있습니다(`appsscript.json`의 `access: MYSELF`).

## 문제가 생기면

- **Deploy가 "invalid_grant"로 실패** — 로그인 열쇠가 만료됐습니다. 1단계의 `login`만 다시 하고 `CLASPRC_JSON`을 새 값으로 바꿉니다.
- **"User has not enabled the Apps Script API"** — 0단계를 확인합니다.
- **열쇠가 새었다고 의심되면** — <https://myaccount.google.com/permissions> 에서 clasp 접근을 해제하고 1단계를 다시 합니다.

이 문서에는 실제 ID나 열쇠 값을 적지 않습니다.
