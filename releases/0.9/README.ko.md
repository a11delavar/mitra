---
title: 라이브 Markdown 편집기, 알림 서비스와 웹훅, 캘린더 그룹, TickTick
---
Mitra 0.9에서는 설명을 쓰기가 더 쉬워지고 알림을 받기도 더 편해졌습니다. 이제 사이드바에서 캘린더를 생각하는 방식대로 묶을 수 있고, 아직 차단된 작업에 체크하기 전에는 Mitra가 먼저 물어보며, 날짜는 숫자까지 로캘을 따릅니다. 또한 이제 일본어, 한국어, 베트남어로도 Mitra를 쓸 수 있습니다.

## 왜 Mitra인가
(그레고리력) 올해의 마지막 릴리스!

Mitra는 올해 초, 충분히 쓸 만한 기능과 온전히 내 것이라는 점 사이에서 선택하지 않아도 되는 캘린더를 바라며 시작했습니다. 그로부터 몇 달이 흐르는 동안, 늘 바랐던 바로 그 캘린더가 되었습니다. 매일 아침 열기 편안하고, 더는 신경 쓰지 않아도 될 만큼 믿음직하며, 이제는 Mitra 자체의 릴리스를 계획하는 곳이기도 합니다.

몇 달 전 처음 시작했던 자리와 지금 서 있는 자리를 돌아보면, 그동안 멀리 온 것이 뿌듯합니다. 사용해 주시고, 버그를 제보하고, 토론에 참여하고, 풀 리퀘스트를 보내 주신 모든 분께 감사드립니다. 다가오는 해에도 계획해 둔 것이 많으니, 좋은 한 해로 만들어 갑시다.

[@a11delavar](https://github.com/a11delavar)

## 라이브 Markdown 편집기
항목의 설명이 이제 하나의 편집기가 되었습니다. 제목, 목록, 링크, 콜아웃, 표가 쓰는 대로 서식이 입혀진 모습으로 보이고, 커서가 있는 줄만 Markdown을 보여 줍니다. 체크리스트 항목은 그 자리에서 체크하고, Ctrl+B와 Ctrl+I(Mac에서는 ⌘B와 ⌘I)로 글자를 굵게 하거나 기울일 수 있습니다.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="제목, 체크리스트, 콜아웃, 표가 있는 작업 설명. 한 줄만 Markdown을 보여 준다">
</picture>

## 알림 서비스와 웹훅
알림이 ntfy를 통해, 또는 Telegram, Gotify, 이메일 등 Apprise가 연결하는 여러 서비스를 통해 Mitra가 설치되지 않은 휴대폰에도 전달됩니다. 웹훅은 알림 시간이 되었을 때, 그리고 항목을 만들거나 바꾸거나 삭제했을 때나 작업을 완료했을 때 Home Assistant 같은 내 자동화에 알려 줍니다. 모든 요청에는 서명이 붙어 있어 내 Mitra에서 왔는지 확인할 수 있습니다.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="알림 화면이 열린 설정. 기본 알림, 그 아래 기기 및 서비스에 ntfy 토픽과 Apprise를 통한 가족 채팅, 이어서 웹훅 두 개가 있습니다. 하나는 Home Assistant용이고, 다른 하나는 완료된 작업만 받습니다">
</picture>

문서: [알림 서비스](../../docs/notifications.md)

## 사용자 지정 캘린더 그룹
연동별 그룹과 함께, 사이드바의 캘린더를 원하는 방식으로 묶고 그룹 전체를 한 번에 숨기거나 표시할 수 있습니다. 어느 연동의 캘린더든 그룹으로 끌어 넣을 수 있고, 어떻게 묶든 순서는 그대로 유지됩니다.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="맨 위에 Personal과 Hobbies, 그 아래 Career 그룹과, 공유 계정의 Partner와 School을 Upkeep과 함께 모은 Family 그룹이 있는 사이드바. 목록 끝에 새 그룹과 묶기 버튼이 있습니다. 그 메뉴가 열려 사용자 지정이 선택되어 있습니다">
</picture>

## 차단된 작업 경고
다른 작업을 아직 기다리는 작업에 체크하면 Mitra가 먼저 물어봅니다. 그 작업도 끝났는데 체크만 잊었다면 **모두 완료로 표시**로 함께 완료할 수 있습니다. 일부러 순서를 바꿔 하고 있다면 **이것만**으로 이 작업만 완료합니다. Mitra는 결코 길을 막지 않고, 실수가 아니었는지만 확인합니다.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="다른 작업을 기다리는 작업 위에 뜬 ‘아직 막혀 있음’ 질문과 ‘모두 완료로 표시’, ‘이것만’">
</picture>

## 고급 로캘
Mitra는 언어와 지역에 맞춰 날짜를 표기하며, 이제 각 부분을 따로 바꿀 수 있습니다. 언어 아래의 **고급**을 열어 지역, 달력, 12시간제 또는 24시간제 시계, 한 주가 시작되는 요일, 숫자를 고르세요. 모든 선택지에 예시가 보이므로 고르기 전에 결과를 확인할 수 있습니다.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="「일반」을 연 설정 화면. 언어의 고급 보기에 지역, 달력, 시계, 한 주의 첫날, 숫자 행이 있으며, 그 아래에 이들로 정해지는 날짜, 주말, 숫자, 시간대 이름이 표시됨">
</picture>

## TickTick
TickTick 계정을 연결하면 받은 편지함과 목록이 일정과 같은 타임라인에 놓이고 양방향으로 동기화됩니다.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="연동 추가 대화 상자. 다른 서비스들 사이에서 포인터가 TickTick 위에 있습니다">
</picture>

문서: [TickTick](../../docs/integrations/ticktick.md)

## 더 많은 언어
이제 Mitra를 일본어, 한국어, 베트남어로 쓸 수 있습니다. 각 언어는 문서와 웹사이트까지 모두 번역되어 있습니다. 일본어와 한국어는 각 언어를 위해 만들어진 글꼴로 표시됩니다.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="japanese-week-dark.webp">
	<img src="japanese-week-light.webp" alt="일본어로 표시된 주간 보기, 반복 일정이 편집기에 열려 있음">
</picture>

## 기여자
- [@a11delavar](https://github.com/a11delavar)
- [@Mugwort150](https://github.com/Mugwort150)
- [@d8monx](https://github.com/d8monx)
- [@jkngale](https://github.com/jkngale)
