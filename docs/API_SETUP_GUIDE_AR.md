# 🔑 دليل استخراج وربط مفاتيح API لكل منصة — مُجمِّع المنصات

يشرح هذا الدليل خطوة بخطوة كيفية الحصول على مفاتيح المطورين الرسمية لربطها داخل صفحة **«ربط المنصات والإعدادات»** في التطبيق، والانتقال من **وضع المحاكاة (Sandbox Mode)** إلى **وضع التشغيل الحقيقي (Live Mode)**.

---

## 1. Google Gemini API (لاستوديو الذكاء الاصطناعي والصور المصغرة)
1. افتح منصة المطورين **Google AI Studio**: `https://aistudio.google.com/`
2. سجّل الدخول بحساب Google ثم اختر **Get API Key > Create API Key**.
3. انسخ المفتاح والصقه في خانة **مفتاح Google Gemini API** في صفحة الإعدادات داخل التطبيق.
4. اضغط زر **«حفظ واختبار اتصال Gemini»** للتأكد من جاهزية كتابة السكربت وتوليد الخلفيات.

---

## 2. YouTube Data API v3 (الفيديوهات الطويلة وShorts والصور المصغرة)
1. افتح **Google Cloud Console**: `https://console.cloud.google.com/`
2. أنشئ مشروعاً جديداً (مثلاً `Mujamma-Al-Minasat`).
3. من قائمة **APIs & Services > Library** ابحث عن **YouTube Data API v3** واضغط **Enable**.
4. من **APIs & Services > Credentials**:
   - أنشئ **API Key** (ضعه في خانة `YouTube Data API v3 Key`).
   - أنشئ **OAuth 2.0 Client ID** (نوع: Web Application) وأضف رابط التطبيق ضمن Authorized JavaScript origins وRedirect URIs.
   - انسخ **Client ID** و**Client Secret** إلى صفحة الإعدادات في التطبيق.

---

## 3. Meta Graph API (صفحات Facebook + حسابات Instagram Business)
1. افتح **Meta for Developers**: `https://developers.facebook.com/`
2. أنشئ تطبيقاً جديداً من نوع **Business**.
3. أضف منتجي **Facebook Login for Business** و**Instagram Graph API**.
4. من **App Settings > Basic** انسخ:
   - **App ID** (ضعه في `Meta App ID`)
   - **App Secret** (ضعه في `Meta App Secret`)
5. من **Graph API Explorer** استخرج **Page Access Token** مع الصلاحيات التالية:
   - `pages_manage_posts`, `pages_read_engagement`, `instagram_basic`, `instagram_content_publish`
6. انسخ معرّف صفحة فيسبوك (`Facebook Page ID`) ومعرّف حساب إنستقرام التجاري (`Instagram Business Account ID`) وألصقهما في الإعدادات.

---

## 4. TikTok Content Posting API
1. افتح **TikTok for Developers**: `https://developers.tiktok.com/`
2. أنشئ تطبيقاً جديداً وأضف منتج **Content Posting API** مع صلاحية `video.publish` و`video.upload`.
3. بعد الموافقة على التطبيق، انسخ **Client Key** و**Client Secret** وأدخلهما في بطاقة تيك توك داخل الإعدادات.

---

## 5. منصة X (Twitter API v2)
1. افتح **X Developer Portal**: `https://developer.x.com/`
2. أنشئ مشروعاً وتطبيقاً جديداً وفعّل **User authentication settings** بصلاحيات **Read and Write** مع **OAuth 2.0**.
3. انسخ **OAuth 2.0 Client ID** و**Access / Bearer Token** وألصقهما في بطاقة منصة X.

---

## 6. Snapchat Public Profile API
1. افتح **Snap Kit Developer Portal**: `https://kit.snapchat.com/`
2. أنشئ تطبيقاً جديداً وفعّل صلاحيات النشر للملفات العامة (`Creative Kit` / `Public Profile`).
3. انسخ **Client ID** و**Access Token** إلى بطاقة سناب شات.

---

## 7. Telegram Bot API (النشر الفوري للقنوات)
1. افتح المحادثة الرسمية **@BotFather** داخل تطبيق Telegram.
2. أرسل الأمر `/newbot` واتبع الخطوات للحصول على **Bot Token**.
3. أضف البوت كـ **مشرف (Administrator)** في قناتك مع صلاحية **Post Messages**.
4. أدخل **Bot Token** ومعرّف القناة (مثل `@channel_username` أو `-100...`) في بطاقة تيليجرام داخل التطبيق.

---

## نصيحة أمنية مهمة
- لا تشارك هذه المفاتيح مع أي شخص ولا ترفع ملف `.env` أو مجلد `security_keys/` إلى GitHub إطلاقاً.
- داخل التطبيق تُحفظ المفاتيح محلياً في متصفحك فقط، ويمكنك مسحها في أي لحظة بنقرة واحدة من صفحة الإعدادات.
