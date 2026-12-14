---
title: 实时 Markdown 编辑器、更好的子任务、TickTick、通知服务和 Webhook
---
Mitra 0.9 仍在规划中。它把更大的工作汇聚到一起并展示接下来能做什么，让侧边栏顺着你的思路组织，并按你阅读的方式书写日期。

## 实时 Markdown 编辑器
条目的描述现在是一个统一的编辑器：标题、列表、链接、提示框和表格在你书写时就以排好版的样子显示，只有光标所在的那一行显示 Markdown 原文。清单项可以就地勾选，用 Ctrl+B 和 Ctrl+I（Mac 上为 ⌘B 和 ⌘I）把文字设为粗体或斜体。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="一个任务的描述，包含标题、清单、提示框和表格，其中一行显示 Markdown 原文">
</picture>

## 更好的子任务
同一个条目的子任务在月视图和年视图中共用一条通道，让一个项目读起来像一条线，较短的子任务折叠在其中。表格会把子任务嵌套在父条目下面，年视图也可以隐藏它们。任务的进度会按每个子任务的大小加权，所以一项大工作比一件小事分量更重，而事件会显示其下任务的进度。没有自己截止日期的子任务会沿用父条目的截止日期。

## 自定义日历分组
按你自己的方式为侧边栏中的日历分组，与按集成分组并存，并可一次隐藏或显示整个分组。可以把任何集成的日历拖进分组，无论怎样分组，它们的顺序都保持不变。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="侧边栏顶部是 Personal 和 Hobbies，下面是 Career 分组，以及把共享账户的 Partner 和 School 与 Upkeep 放在一起的 Family 分组，列表末尾是新建分组和分组按钮，其菜单已打开并选中自定义">
</picture>

## 高级区域设置
Mitra 按你的语言和地区书写日期，现在你可以单独调整每一部分。打开语言下方的**高级**，即可选择地区、历法、12 或 24 小时制、每周从哪天开始以及数字。每个选项都附有示例，选之前就能看到效果。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="设置打开在“通用”页：语言的高级视图，地区、历法、时钟、每周的第一天和数字各占一行，再往下是由它们得出的日期、周末、数字和时区名称">
</picture>

## 现在就能做的任务
规划会把没有被其他未完成任务阻塞的未完成任务单独列在一个分区里，让你清楚现在可以着手做什么。

## 阻塞任务的提醒
勾选一个还在等待其他任务的任务时，Mitra 会先问你一句。另一个其实也做完了，只是忘了勾？**全部标为完成** 会把它们一起完成。是有意不按顺序来？**仅此一项** 只完成这个任务。Mitra 从不拦着你，只是确认这不是手滑。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="在等待其他任务的任务上方弹出的“仍被阻塞”提问，带有“全部标为完成”和“仅此一项”">
</picture>

## TickTick
连接你的 TickTick 账户，你的收集箱和清单会和你的日程出现在同一条时间线上，并双向同步。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="“添加集成”对话框，指针停在其他服务之间的 TickTick 上">
</picture>

文档：[TickTick](../../docs/integrations/ticktick.md)

## 通知服务和 Webhook
提醒可以通过 ntfy，或者 Telegram、Gotify、电子邮件以及 Apprise 支持的众多其他服务送到你的手机，手机上不必安装 Mitra。Webhook 会在提醒到期时，以及你创建、更改或删除条目、完成任务时，通知你自己的自动化，例如 Home Assistant；每个请求都带有签名，可以确认它来自你的 Mitra。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="已打开“通知”页的设置：默认提醒，然后是“设备和服务”下的一个 ntfy 主题和一个通过 Apprise 的家庭群聊，再往下是两个 Webhook，一个给 Home Assistant，另一个只接收已完成的任务">
</picture>

文档：[通知服务](../../docs/notifications.md)

## 更多语言
Mitra 现已支持日语、韩语和越南语，每种语言都完整翻译，包括文档和网站。日语和韩语使用为它们设计的字体。

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="japanese-week-dark.webp">
	<img src="japanese-week-light.webp" alt="日语界面的周视图，一个重复日程在编辑器中打开">
</picture>

## 贡献者
- [@a11delavar](https://github.com/a11delavar)
- [@Mugwort150](https://github.com/Mugwort150)
- [@d8monx](https://github.com/d8monx)
