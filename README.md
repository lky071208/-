# 핏룸 (FitRoom)

3각도 실사 착샷 비교, 전·후 핏 비교 슬라이더, 룩북 갤러리, 실측 사이즈 판정기를 담은 가상 피팅룸 웹 앱입니다.
같은 정적 파일을 **PWA(홈 화면 설치형 앱)** 로도, **Capacitor** 로 App Store / Google Play 앱으로도 낼 수 있게 구성해 두었습니다.

- 웹(PWA) 배포: https://fitroom-app.vercel.app
- 개인정보처리방침: https://fitroom-app.vercel.app/privacy.html (별칭: https://fitroom-app.vercel.app/privacy)
- 저장소: https://github.com/lky071208/- (`main` 브랜치 → Vercel 자동 배포)

## 주요 기능
- **착샷 · 3D**: 정면·측면·뒷모습 전환, 룩북 갤러리, 최신 착샷·샘플 전환
- **전 · 후 핏 비교 슬라이더**: 원본 사진과 현재 착샷을 좌우 드래그로 비교
- **사이즈 · 핏**: 키·몸무게·발 사이즈 기반 추천 및 쇼핑몰 단면 실측(cm) 비교 판정기
- **내 사진 · 옷**: 인물 사진·의류 업로드 및 안전 동의 게이트, 갤러리 저장·공유
- **안내 · 보안**: 기획·차별성, 저장 현황(브라우저 로컬), 일괄 초기화, 개인정보처리방침 링크

## 폴더 구성
| 파일 | 역할 |
| --- | --- |
| `index.html` | 앱 본체 (PWA 메타 태그·서비스 워커 등록 포함) |
| `privacy.html` | 스토어 심사용 개인정보처리방침 |
| `manifest.json` | PWA 매니페스트 (이름·아이콘·테마 색) |
| `sw.js` | 서비스 워커 (앱 셸 캐시, 네트워크 우선·오프라인 시 캐시) |
| `icons/` | 앱 아이콘 (`icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, 원본 `icon-source-1024.png`) |
| `scripts/make_icons.py` | 아이콘 생성 스크립트 (Pillow) |
| `scripts/copy-www.mjs` | Capacitor용 `www/` 폴더 생성 스크립트 |
| `package.json`, `capacitor.config.json` | Capacitor 앱 변환 설정 |
| `images/`, `share-data.js` | 착샷 이미지와 공유 데이터 |

## PWA로 홈 화면에 추가하기
별도 스토어 설치 없이 지금 바로 "앱처럼" 쓸 수 있습니다.

- **iPhone (Safari)**: https://fitroom-app.vercel.app 접속 → 공유 버튼(□↑) → **홈 화면에 추가** → "핏룸" 이름 확인 후 추가
- **Android (Chrome)**: https://fitroom-app.vercel.app 접속 → ⋮ 메뉴 → **앱 설치** 또는 **홈 화면에 추가**
- 홈 화면 아이콘으로 열면 주소창 없는 전체 화면(standalone)으로 뜨고, 한 번 연 뒤에는 오프라인에서도 앱 껍데기가 열립니다.
- 아이콘을 바꾸고 싶으면 `python3 scripts/make_icons.py` 로 다시 만들면 됩니다 (필요: `pip install pillow`).

## 개인정보처리방침
- 공개 URL: **https://fitroom-app.vercel.app/privacy.html**
- 스토어 심사 제출 시 이 URL을 "개인정보처리방침 URL" 칸에 그대로 넣으면 됩니다.
- 현재 문의처는 플레이스홀더 `[문의 이메일 등록 예정]` 입니다. **출시 전에 `privacy.html`의 7번 문의처 항목을 실제 문의 이메일로 바꿔 주세요.** (개인 Gmail을 공개 페이지에 노출하고 싶지 않다면 별도 지원용 주소를 만드는 것을 권장합니다.)
- 방침 내용은 현재 버전의 실제 동작에 맞춰 작성했습니다: 회원가입 없음, 사진·신체 정보는 기기 브라우저 `localStorage`에만 저장·처리, 외부 서버 전송 없음, `안내 · 보안` 탭 버튼으로 초기화. AI 합성 백엔드나 계정 로그인이 추가되면 방침을 먼저 개정합니다.

## Vercel 배포 설정 주의사항
- `vercel.json`에 `"framework": null`, `"outputDirectory": "."`를 명시해 **정적 파일을 그대로 서빙**합니다. `cleanUrls`는 꺼 두었고(`/privacy.html`이 200으로 바로 열리도록), `/privacy` 요청은 `/privacy.html`로 리라이트됩니다. `sw.js`는 캐시하지 않도록(`max-age=0, must-revalidate`) 헤더를 지정했습니다.
- `package.json`에는 `build` 스크립트를 두지 않았습니다 (Capacitor 의존성은 앱 빌드용이며 Vercel 빌드에는 쓰이지 않음). `build` 스크립트를 추가하면 Vercel이 그걸 실행하려 하니 넣지 마세요.
- `.gitignore`로 `node_modules/`, `www/`, `android/`, `ios/`는 저장소에서 제외됩니다. `.vercelignore` 없이도 정적 파일만 배포됩니다.

## Capacitor로 Android / iOS 앱 빌드하기
### 준비물
- Node.js 20 이상, npm
- **Android**: Android Studio (최신), JDK 21 권장, Google Play Console 개발자 계정 (1회 $25)
- **iOS**: macOS + Xcode (최신), Apple Developer Program (연 $99)
- Google Play 비공개 테스트 요건: 신규 개인 개발자 계정은 **테스터 12명 × 연속 14일** 테스트를 거쳐야 프로덕션 출시 가능

### 단계별 명령어
```bash
cd work/fitroom-app

# 1) 의존성 설치 (최초 1회)
npm install

# 2) 정적 리소스만 www/ 로 복사한 뒤 네이티브 플랫폼 추가
npm run cap:add:android   # android/ 폴더 생성
npm run cap:add:ios       # macOS에서만 가능, ios/ 폴더 생성 (CocoaPods 필요)

# 3) 웹 파일을 수정했을 때마다 동기화
npm run cap:sync

# 4) 스튜디오 열기
npm run cap:open:android  # Android Studio에서 실행 → Build > Generate Signed Bundle/APK
npm run cap:open:ios      # Xcode에서 실행 → Product > Archive → App Store Connect
```
- `capacitor.config.json`: `appId` = `com.fitroom.app`, `appName` = `핏룸`, `webDir` = `www`
- 앱 아이콘·스플래시는 `npx @capacitor/assets generate` 등으로 `icons/icon-source-1024.png`을 사용해 만들 수 있습니다.
- 앱 이름·번들 ID는 출시 전에 Play Console / App Store Connect의 앱 정보와 맞춰 주세요.
- 서비스 워커(`sw.js`)는 Capacitor WebView 안에서도 대부분 동작하지만, 네이티브 앱에서는 로컬 파일을 직접 읽으므로 없어도 앱은 정상 동작합니다.

### 스토어 제출 전 사용자가 직접 해야 할 것
1. `privacy.html` 문의처 이메일을 실제 주소로 교체
2. Apple Developer Program(연 $99) / Google Play Console(1회 $25) 계정 등록
3. 앱 아이콘·스크린샷(휴대폰 2장 이상)·짧은 설명·개인정보처리방침 URL 등록
4. Google Play 신규 개인 계정이면 테스터 12명 × 14일 비공개 테스트 진행
5. 앱 내 "내 사진 · 옷" 업로드 기능에 대한 권한·콘텐츠 정책(사진 선택 권한 문구) 검토
