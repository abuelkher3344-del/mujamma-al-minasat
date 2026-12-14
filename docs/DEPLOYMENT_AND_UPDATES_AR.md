# 🚀 دليل التشغيل والبناء والنشر والتحديثات — مُجمِّع المنصات

**اسم الحزمة (Package ID):** `io.github.abuelkher3344_del.mujamma_alminasat`  
**المسار المحلي:** `D:\MujammaAlMinasat_App`

---

## 1. التشغيل المحلي وأوامر التحقق
من داخل مجلد المشروع `D:\MujammaAlMinasat_App`:

```powershell
# تشغيل خادم التطوير المحلي
npm.cmd run dev

# فحص TypeScript + ESLint (بصفر تحذيرات) + بناء الإنتاج في dist/
npm.cmd run verify
```

---

## 2. بنية المجلدات المعتمدة
- `src/`: الكود المصدري للتطبيق (واجهة React + TypeScript + Tailwind v4).
- `public/`: ملفات الـ PWA (`manifest.json`, `sw.js`, `icons/`, `privacy-policy.html`, `.well-known/assetlinks.json`).
- `play_store_assets/`: أصول متجر Google Play (أيقونة `512x512`، غلاف `1024x500`، 4 لقطات شاشة `1080x1920`، سياسة الخصوصية، ونصوص المتجر).
- `docs/`: أدلة الاستخدام وإعداد مفاتيح الـ API والتشغيل.
- `security_keys/`: مجلد محلي معزول تماماً في `.gitignore` لحفظ `keystore.jks` وكلمات المرور ومفاتيح التحديثات.

---

## 3. النشر على الويب (GitHub Pages وموقع أبو الخير للتقنية)
1. تأكد أن المستودع نظيف ولا يحتوي إطلاقاً على `security_keys/` أو `.env` أو `*.jks`.
2. **النشر التلقائي عبر GitHub Pages:**
   - تم تجهيز ملف `.github/workflows/deploy-pages.yml` ليعمل تلقائياً عند الدفع إلى فرع `main`، حيث ينفّذ `npm run verify` ثم ينشر مجلد `dist/`.
   - بفضل إعداد `base: './'` في `vite.config.ts`، تعمل جميع المسارات والأصول (`manifest.json`, `sw.js`, `icons/`) بسلاسة سواء على نطاق جذري أو مسار فرعي مثل `https://abuelkher3344-del.github.io/mujamma-al-minasat/`.
3. **الربط والرفع على موقع أبو الخير للتقنية:**
   - **الطريقة الأولى (استضافة مباشرة):** ارفع محتويات مجلد `dist/` بالكامل إلى المجلد المخصص في استضافة موقع أبو الخير للتقنية (مثلاً `/mujamma-al-minasat/` أو نطاق فرعي مثل `app.abuelkher-tech...`).
   - **الطريقة الثانية (ربط نطاق مخصص مع GitHub Pages):** أضف ملف `CNAME` في `public/CNAME` يحتوي النطاق الفرعي المربوط بموقع أبو الخير للتقنية مع سجل DNS من نوع `CNAME` يشير إلى `abuelkher3344-del.github.io`.
   - تأكد من توفر هذه الملفات عبر HTTPS:
     - `manifest.json`
     - `sw.js`
     - `.well-known/assetlinks.json`
     - `privacy-policy.html`

---

## 4. إخراج نسخة الموبايل (PWA / Android TWA `.aab`)
1. **تطبيق ويب تقدمي (PWA):** يعمل مباشرة على أندرويد وآيفون عبر المتصفح مع خيار "إضافة إلى الشاشة الرئيسية" ودعم العمل دون اتصال عبر `public/sw.js`.
2. **حزمة أندرويد للمتجر (TWA / `.aab`) عبر Bubblewrap:**
   ```powershell
   bubblewrap.cmd init --manifest=https://abuelkher3344-del.github.io/mujamma-al-minasat/manifest.json
   bubblewrap.cmd build
   ```
   مع الإشارة إلى مفتاح التوقيع المحلي `D:\MujammaAlMinasat_App\security_keys\keystore.jks` والاسم المستعار `mujamma_alminasat`.
3. **في حال الرغبة بغلاف Capacitor لاحقاً:** البنية جاهزة عبر `dist/` ويمكن تهيئته مباشرة بـ `npx cap init` مع `webDir: "dist"`.

---

## 4. سياسة التحديثات المستقبلية
1. عند كل تحديث برمجي جديد: حدّث رقم النسخة، ونفّذ `npm.cmd run verify`، وادفع الكود النظيف إلى GitHub.
2. عند إصدار تحديث لمتجر Google Play: ارفع رقم `versionCode` و`versionName` وأعد البناء بنفس `keystore.jks` الموجود داخل `security_keys/`.
3. تذكّر عدم حذف أي بصمات سابقة داخل ملف `assetlinks.json` الجذري عند إضافة بصمة Google Play App Signing.
