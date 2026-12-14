---
title: ライブMarkdownエディタ、サブタスクの改善、TickTick、通知サービスとWebhook
---
Mitra 0.9はまだ計画中です。大きな作業をひとまとまりにして次にできることを示し、サイドバーをあなたの考え方に合わせ、日付をあなたの読み方で書きます。

## ライブMarkdownエディタ
項目の説明はひとつのエディタになりました。見出し、リスト、リンク、コールアウト、表は書いているそばから整った見た目になり、カーソルのある行だけがMarkdownを表示します。チェックリストの項目はその場でチェックでき、Ctrl+BとCtrl+I（Macでは⌘Bと⌘I）で太字や斜体にできます。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="見出し、チェックリスト、コールアウト、表を含むタスクの説明。1行だけがMarkdownを表示している">
</picture>

## サブタスクの改善
項目のサブタスクは月ビューと年ビューでひとつのレーンを共有するので、プロジェクトが1行として読め、短いサブタスクはその中に折りたたまれます。テーブルはサブタスクを親の下に入れ子にし、年ビューでは隠せます。タスクの進捗はサブタスクを大きさで重み付けするので、長い作業は短い作業より大きく数えられ、予定はその下のタスクの進捗を表示します。独自の期日を持たないサブタスクは親の期日を受け継ぎます。

## カレンダーの自由なグループ化
連携ごとのグループ化に加えて、サイドバーのカレンダーを自分好みにグループ化し、グループ全体を一度に表示・非表示できます。どの連携のカレンダーもグループへドラッグでき、どうグループ化しても並び順は保たれます。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="上に Personal と Hobbies、その下に Career グループと、共有アカウントの Partner と School を Upkeep とまとめた Family グループがあるサイドバー。一覧の末尾に新しいグループとグループ分けボタン。そのメニューが開き、カスタムが選ばれています">
</picture>

## 高度なロケール設定
Mitraは言語と地域に合わせて日付を書きますが、これからは各部分を個別に変えられます。言語の下にある**詳細設定**を開くと、地域、暦、12時間制か24時間制か、週の始まりの曜日、数字を選べます。どの選択肢にも例が表示されるので、選ぶ前に仕上がりを確認できます。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="「一般」を開いた設定画面。言語の詳細設定に地域・暦・時計・週の始まりの曜日・数字の行が並び、さらにその下に、それらで決まる日付・週末・数値・タイムゾーン名が表示されている">
</picture>

## いまできるタスク
計画タブに、ほかの未完了タスクにブロックされていない未完了タスクが専用のセクションに並ぶので、いますぐ取り組めることが一目で分かります。

## ブロックされたタスクへの警告
ほかのタスクを待っているタスクにチェックを入れると、Mitra はまず確認します。もう一方も終わっていて、チェックし忘れていただけなら、**すべて完了にする** でまとめて完了にできます。わざと順番を変えているなら、**これだけ** でこのタスクだけを完了にします。Mitra が邪魔をすることはありません。うっかりでないことを確かめるだけです。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="ほかのタスクを待っているタスクの上に出た「まだブロックされています」の確認と、「すべて完了にする」「これだけ」">
</picture>

## TickTick
TickTickのアカウントを接続すると、インボックスと各リストが予定と同じタイムラインに並び、双方向に同期されます。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="連携を追加ダイアログ。ほかのサービスの中でTickTickにポインターが合っています">
</picture>

ドキュメント：[TickTick](../../docs/integrations/ticktick.md)

## 通知サービスとWebhook
リマインダーが、ntfyを通じて、またはTelegram、Gotify、メールなどAppriseが対応する多くのサービスを通じて、Mitraをインストールしていない電話にも届きます。Webhookは、リマインダーの時刻が来たときや、項目を作成・変更・削除したとき、タスクを完了したときに、Home Assistantなど自分の自動化に知らせます。各リクエストには署名が付くので、自分のMitraから来たことを確かめられます。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="通知を開いた設定画面。既定のリマインダー、その下のデバイスとサービスにntfyのトピックとApprise経由の家族チャット、さらにWebhookが2つあり、1つはHome Assistant用、もう1つは完了したタスクだけを受け取ります">
</picture>

ドキュメント：[通知サービス](../../docs/notifications.md)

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
