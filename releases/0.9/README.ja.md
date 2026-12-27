---
title: ライブMarkdownエディタ、通知サービスとWebhook、カレンダーのグループ化、TickTick
---
Mitra 0.9では、説明が書きやすくなり、リマインダーも受け取りやすくなりました。サイドバーでは自分の考え方に合わせてカレンダーをグループ化でき、まだブロックされているタスクにチェックを入れる前にはMitraが確認し、日付は数字に至るまでロケールに従います。さらに、日本語、韓国語、ベトナム語にも対応しました。

## なぜMitraか
（グレゴリオ暦の）今年最後のリリース！

Mitraは今年の初め、高機能であることと自分の手元にあることのどちらかを選ばなくていいカレンダーが欲しいという思いから始まりました。あれから数か月が経ち、ずっと欲しかったカレンダーになっています。毎朝開くのが落ち着く場所で、余計な心配をせずに頼れる存在になり、今ではMitra自身のリリース計画を立てる場所にもなりました。

数か月前の始まりと今を比べると、ここまで来られたことを誇りに思います。使ってくれた方、バグを報告してくれた方、ディスカッションに参加してくれた方、プルリクエストを送ってくれた方に感謝します。来年に向けても予定していることがたくさんあるので、良い一年にしましょう。

[@a11delavar](https://github.com/a11delavar)

## ライブMarkdownエディタ
項目の説明はひとつのエディタになりました。見出し、リスト、リンク、コールアウト、表は書いているそばから整った見た目になり、カーソルのある行だけがMarkdownを表示します。チェックリストの項目はその場でチェックでき、Ctrl+BとCtrl+I（Macでは⌘Bと⌘I）で太字や斜体にできます。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="見出し、チェックリスト、コールアウト、表を含むタスクの説明。1行だけがMarkdownを表示している">
</picture>

## 通知サービスとWebhook
リマインダーが、ntfyを通じて、またはTelegram、Gotify、メールなどAppriseが対応する多くのサービスを通じて、Mitraをインストールしていない電話にも届きます。Webhookは、リマインダーの時刻が来たときや、項目を作成・変更・削除したとき、タスクを完了したときに、Home Assistantなど自分の自動化に知らせます。各リクエストには署名が付くので、自分のMitraから来たことを確かめられます。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="通知を開いた設定画面。既定のリマインダー、その下のデバイスとサービスにntfyのトピックとApprise経由の家族チャット、さらにWebhookが2つあり、1つはHome Assistant用、もう1つは完了したタスクだけを受け取ります">
</picture>

ドキュメント：[通知サービス](../../docs/notifications.md)

## カレンダーの自由なグループ化
連携ごとのグループ化に加えて、サイドバーのカレンダーを自分好みにグループ化し、グループ全体を一度に表示・非表示できます。どの連携のカレンダーもグループへドラッグでき、どうグループ化しても並び順は保たれます。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="上に Personal と Hobbies、その下に Career グループと、共有アカウントの Partner と School を Upkeep とまとめた Family グループがあるサイドバー。一覧の末尾に新しいグループとグループ分けボタン。そのメニューが開き、カスタムが選ばれています">
</picture>

## ブロックされたタスクへの警告
ほかのタスクを待っているタスクにチェックを入れると、Mitra はまず確認します。もう一方も終わっていて、チェックし忘れていただけなら、**すべて完了にする** でまとめて完了にできます。わざと順番を変えているなら、**これだけ** でこのタスクだけを完了にします。Mitra が邪魔をすることはありません。うっかりでないことを確かめるだけです。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="ほかのタスクを待っているタスクの上に出た「まだブロックされています」の確認と、「すべて完了にする」「これだけ」">
</picture>

## 高度なロケール設定
Mitraは言語と地域に合わせて日付を書きますが、これからは各部分を個別に変えられます。言語の下にある**詳細設定**を開くと、地域、暦、12時間制か24時間制か、週の始まりの曜日、数字を選べます。どの選択肢にも例が表示されるので、選ぶ前に仕上がりを確認できます。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="「一般」を開いた設定画面。言語の詳細設定に地域・暦・時計・週の始まりの曜日・数字の行が並び、さらにその下に、それらで決まる日付・週末・数値・タイムゾーン名が表示されている">
</picture>

## TickTick
TickTickのアカウントを接続すると、インボックスと各リストが予定と同じタイムラインに並び、双方向に同期されます。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="連携を追加ダイアログ。ほかのサービスの中でTickTickにポインターが合っています">
</picture>

ドキュメント：[TickTick](../../docs/integrations/ticktick.md)

## 対応言語の追加
Mitraは日本語、韓国語、ベトナム語に対応しました。どの言語もドキュメントとウェブサイトまで含めてすべて翻訳されています。日本語と韓国語はそれぞれのために作られた書体で表示されます。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="japanese-week-dark.webp">
	<img src="japanese-week-light.webp" alt="日本語の週表示。繰り返しの予定がエディターで開いています">
</picture>

## コントリビューター
- [@a11delavar](https://github.com/a11delavar)
- [@Mugwort150](https://github.com/Mugwort150)
- [@d8monx](https://github.com/d8monx)
- [@jkngale](https://github.com/jkngale)
