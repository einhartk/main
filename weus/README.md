# weus

Google 로그인으로 인사를 남기고, 방명록을 실시간으로 함께 보는 작은 미니홈피입니다. 정적 웹 페이지와 Firebase Authentication / Cloud Firestore를 사용합니다.

기능 진행 상황은 [TODO.md](./TODO.md)에서 관리합니다.

프로필 링크를 클릭하면 사용자별 개인 홈피(`profile.html?uid=...`)로 이동합니다. 개인 홈피에서는 자기소개, 오늘의 기록, 방문자 방명록을 볼 수 있고 본인 계정으로 로그인한 경우 소개글을 수정할 수 있습니다.

개인 홈피 방명록은 굵게/기울임, 이미지 첨부, YouTube 영상 첨부를 지원합니다. 이미지는 500KB 이하로 제한하며, 저장 전 허용된 HTML과 YouTube 주소만 남기는 정화 과정을 거칩니다.

## 시작하기

1. 이 저장소의 다른 프로젝트와 같은 Firebase 프로젝트(`rrrwiki-34d77`)를 사용합니다. 이미 설정된 값은 `firebase-config.js`에 연결되어 있습니다. Firebase Console에서 **Authentication > Sign-in method > Google**이 사용 설정되어 있는지 확인합니다.
2. **Firestore Database**를 생성하고 `data/firestore.rules` 내용을 Rules 탭에 게시합니다.
3. 별도 설정 파일을 만들 필요 없이 `js/firebase-config.js`가 기존 프로젝트 설정을 사용합니다. 다른 Firebase 프로젝트로 바꾸려면 이 파일의 값만 교체하면 됩니다.
4. 로컬 서버로 폴더를 실행합니다. 예: `npx serve .` 또는 VS Code Live Server. `file://`로 직접 열면 모듈을 불러오지 못합니다.
5. Firebase Authentication의 승인된 도메인에 배포 도메인과 로컬 개발 호스트(`localhost`)가 등록되어 있는지 확인합니다.

`auth/configuration-not-found`가 표시되면 Firebase Console에서 프로젝트 `rrrwiki-34d77`를 선택한 다음 **Authentication > Sign-in method > Google > 사용 설정**을 켜고 저장하세요. 이어서 **Authentication > Settings > 승인된 도메인**에 현재 접속 주소의 호스트를 추가합니다. 로컬 개발이라면 `localhost`를 추가하면 됩니다. Google Cloud Console에서 직접 OAuth 클라이언트를 만들 필요는 없습니다.

Firebase 프로젝트 설정을 마치기 전에도 화면을 볼 수 있습니다. 실제 Google 로그인과 방명록 저장은 Firebase 설정이 있어야 동작합니다. `js/firebase-config.js`는 프로젝트별 비밀 키가 아니라 클라이언트 설정이지만, Firestore 보안 규칙과 승인 도메인을 올바르게 설정해 주세요.
