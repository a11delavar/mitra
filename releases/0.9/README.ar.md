---
title: محرر Markdown مباشر وخدمات الإشعارات وWebhooks وتجميع التقويمات وTickTick
---
لا يزال Mitra 0.9 قيد التخطيط. فهو يأتي بمحرر Markdown مباشر، ويرسل تذكيراتك إلى حيث تريدها، ويجعل الشريط الجانبي يتبع طريقتك في التفكير، ويكتب التواريخ كما تقرؤها.

## محرر Markdown مباشر
صار وصف العنصر محررًا واحدًا: تظهر العناوين والقوائم والروابط والتنبيهات والجداول منسّقةً وأنت تكتب، ولا يُظهر صيغة Markdown إلا السطرُ الذي أنت فيه. أشِّر على بند من قائمة التحقق في مكانه، واجعل النص عريضًا أو مائلًا بالاختصارين Ctrl+B وCtrl+I (⌘B و⌘I على Mac).

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="markdown-description-dark.webp">
	<img src="markdown-description-light.webp" alt="وصف مهمة فيه عنوان وقائمة تحقق وتنبيه وجدول، وسطر واحد يُظهر صيغة Markdown">
</picture>

## خدمات الإشعارات وWebhooks
تصل التذكيرات إلى هاتفك عبر ntfy، أو عبر Telegram وGotify والبريد الإلكتروني والخدمات الكثيرة الأخرى التي يتعامل معها Apprise، دون أن يكون Mitra مثبّتًا عليه. ويُخبر الـ Webhook أتمتتك الخاصة، مثل Home Assistant، حين يحين موعد تذكير وحين تنشئ عنصرًا أو تغيّره أو تحذفه أو تُتمّ مهمة، وكل طلب موقّع لتعرف أنه جاء من Mitra الخاص بك.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="notifications-dark.webp">
	<img src="notifications-light.webp" alt="الإعدادات مفتوحة على الإشعارات: التذكيرات الافتراضية، ثم تحت الأجهزة والخدمات موضوع في ntfy ودردشة العائلة عبر Apprise، ثم Webhook لـ Home Assistant وآخر لا يُبلَّغ إلا بالمهام المكتملة">
</picture>

التوثيق: [خدمات الإشعارات](../../docs/notifications.md)

## تجميع مخصص للتقويمات
جمّع التقويمات في الشريط الجانبي بطريقتك الخاصة، إلى جانب تجميعها حسب التكامل، وأخفِ مجموعة كاملة أو أظهرها دفعة واحدة. اسحب تقويمات من أي تكامل إلى مجموعة، وتحتفظ بترتيبها أيًّا كانت طريقة تجميعها.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="calendar-groups-dark.webp">
	<img src="calendar-groups-light.webp" alt="الشريط الجانبي وفي أعلاه Personal وHobbies، ثم مجموعة Career ومجموعة Family التي تجمع Partner وSchool من حساب مشترك مع Upkeep، وفي آخر القائمة مجموعة جديدة وزر التجميع، وقائمته مفتوحة على مخصص">
</picture>

## تنبيه عند المهام المعاقة
ضع علامة الإكمال على مهمة ما زالت بانتظار أخرى، وسيسألك Mitra أولًا. هل أنهيت الأخرى أيضًا ونسيت فقط وضع العلامة عليها؟ **وضع علامة على الكل كمكتملة** يغلقهما معًا. هل تعمل خارج الترتيب عن قصد؟ **هذه فقط** تكمل هذه المهمة وحدها. لا يقف Mitra في طريقك أبدًا، بل يتأكد فقط من أن الأمر لم يكن سهوًا.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="blocked-warning-dark.webp">
	<img src="blocked-warning-light.webp" alt="سؤال «ما زالت بانتظار غيرها» فوق مهمة تنتظر أخرى، مع «وضع علامة على الكل كمكتملة» و«هذه فقط»">
</picture>

## إعدادات إقليمية متقدمة
يكتب Mitra التواريخ كما تكتبها لغتك ومنطقتك، والآن يمكنك تغيير كل جزء على حدة. افتح **متقدم** تحت اللغة لتختار المنطقة والتقويم والساعة بنظام 12 أو 24 ساعة واليوم الذي يبدأ به أسبوعك والأرقام. يعرض كل خيار مثالًا، فترى النتيجة قبل أن تختار.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="locale-builder-dark.webp">
	<img src="locale-builder-light.webp" alt="الإعدادات مفتوحة على «عام»: العرض المتقدم للغة، بصف لكل من المنطقة والتقويم والساعة وأول يوم في الأسبوع والأرقام، وتحتها التاريخ وعطلة نهاية الأسبوع والأرقام وأسماء المناطق الزمنية الناتجة عنها">
</picture>

## TickTick
اربط حسابك في TickTick، فتظهر مهام صندوق الوارد وقوائمك بين أحداثك على الخط الزمني نفسه، مع مزامنة في الاتجاهين.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="ticktick-dark.webp">
	<img src="ticktick-light.webp" alt="مربع الحوار «إضافة تكامل»، والمؤشر على TickTick بين المزوّدين الآخرين">
</picture>

التوثيق: [TickTick](../../docs/integrations/ticktick.md)

## لغات أكثر
يتحدث Mitra الآن اليابانية والكورية والفيتنامية، وكل منها مترجمة بالكامل، بما في ذلك التوثيق والموقع. وتظهر اليابانية والكورية بخطوط صُممت لهما.

<picture>
	<source media="(prefers-color-scheme: dark)" srcset="japanese-week-dark.webp">
	<img src="japanese-week-light.webp" alt="الأسبوع باليابانية، مع حدث متكرر مفتوح في محرره">
</picture>

## المساهمون
- [@a11delavar](https://github.com/a11delavar)
- [@Mugwort150](https://github.com/Mugwort150)
- [@d8monx](https://github.com/d8monx)
