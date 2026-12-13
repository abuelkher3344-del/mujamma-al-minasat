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

## 3. النشر على GitHub Pages ثم التحويل إلى تطبيق أندرويد (TWA / `.aab`)
1. تأكد أن `git status` نظيف وأن `git ls-files` لا يحتوي إطلاقاً على `security_keys/` أو `.env` أو `*.jks`.
2. أنشئ مستودعاً على GitHub (مثلاً `mujamma-al-minasat`) وارفع إليه فرع `main`.
3. انشر محتويات مجلد `dist/` (أو عبر GitHub Actions Pages) بحيث يصبح الرابط متاحاً عبر HTTPS مع ملفات:
   - `manifest.json`
   - `sw.js`
   - `.well-known/assetlinks.json`
   - `privacy-policy.html`
4. استخدم أداة **Bubblewrap** لتحويل PWA إلى حزمة Android App Bundle (`.aab`):
   ```powershell
   bubblewrap.cmd init --manifest=https://<username>.github.io/mujamma-al-minasat/manifest.json
   bubblewrap.cmd build
   ```
   مع الإشارة إلى مفتاح التوقيع المحلي `D:\MujammaAlMinasat_App\security_keys\keystore.jks` والاسم المستعار `mujamma_alminasat`.

---

## 4. سياسة التحديثات المستقبلية
1. عند كل تحديث برمجي جديد: حدّث رقم النسخة، ونفّذ `npm.cmd run verify`، وادفع الكود النظيف إلى GitHub.
2. عند إصدار تحديث لمتجر Google Play: ارفع رقم `versionCode` و`versionName` وأعد البناء بنفس `keystore.jks` الموجود داخل `security_keys/`.
3. تذكّر عدم حذف أي بصمات سابقة داخل ملف `assetlinks.json` الجذري عند إضافة بصمة Google Play App Signing.
