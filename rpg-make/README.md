# 새싹 용사 키우기

Firebase Authentication에서 **Google**을 활성화하고 `firebase-config.js`에 웹 설정을 입력하세요. Firestore에는 `firestore.rules`를 게시하세요. 로그인한 계정의 게임 상태는 `users/{uid}` 문서 속 `game` JSON으로 700ms 단위로 저장되고 다른 접속에서도 실시간 반영됩니다.
