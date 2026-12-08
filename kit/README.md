# 카드 문자 자동 가계부 키트

카드 승인 문자가 오면 아이폰이 구글 시트로 보내고, 시트가 가계부에 적고, 폰 홈 화면에서 이번 월급까지 쓸 수 있는 돈을 바로 보는 구조야.

## 시작하는 법 (이것만 하면 돼)

**[SETUP.md](SETUP.md) 전체를 복사해서 Claude 새 대화에 붙여 넣어.** Claude가 순서대로 물어보고 안내해 줘. 막히면 그 화면 캡처를 보내면 돼. 30~40분.

- 복사가 귀찮으면 Claude에게 이렇게만 말해도 돼: `https://raw.githubusercontent.com/oleepme/gagyebu/main/kit/SETUP.md 읽고 그대로 나 세팅해 줘`
- 예시 화면 미리 보기: https://oleepme.github.io/gagyebu/kit/web/#demo

## 들어 있는 것

| 파일 | 하는 일 |
|---|---|
| `SETUP.md` | Claude에게 붙여 넣는 세팅 프롬프트. 단계별 안내와 시행착오에서 나온 운영 규칙 |
| `가계부 템플릿.xlsx` | 빈 시트. 탭 4개: 수신함(문자), 가계부(정리된 지출), 현황판(월급, 카드, 고정비, 구독, 한도, 재무 상태), 원장(통장, 카드 모든 돈 흐름) |
| `apps-script/Code.gs` | 시트에 붙이는 코드 하나. 문자 받기, 문자를 가계부로 정리, 화면에 숫자 넘기기 |
| `web/` | 폰 화면(가계부, 원장 두 페이지). https://oleepme.github.io/gagyebu/kit/web/ 에서 바로 쓰거나 내 GitHub Pages에 올려서 씀 |

## 지킬 것
- 카드번호, 비밀번호, 계좌번호는 어디에도 넣지 마. 이 구조엔 필요 없어.
- 단축어 URL, key 값, 화면 주소는 열쇠야. 단톡방이나 Claude 대화에 붙여 넣지 마.
