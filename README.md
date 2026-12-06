# Frizaland 🍓 — التشغيل من المتصفح فقط

## 1. GitHub
أنشئ مستودعا خاصا (Private) ثم Add file > Upload files، واسحب **محتويات** مجلد frizaland
(المجلدات `src` و`functions` و`public` مع الملفات). يجب أن يظهر `package.json` في أول صفحة المستودع.


## 2. Firebase (console.firebase.google.com)
1. أنشئ مشروعا. Authentication > Sign-in method > فعّل Email/Password.
2. Firestore Database > Create database > Production mode.
3. Firestore > Rules: امسح الموجود، الصق محتوى `firestore.rules`، ثم Publish.
4. Project settings > General > أضف تطبيق Web وانسخ القيم.
5. Project settings > Service accounts > Generate new private key (ملف سري، لا ترفعه إلى GitHub).

## 3. Cloudflare
Workers & Pages > Create > Pages > Connect to Git > اختر المستودع.
- Framework preset: Vite (أو Build command: `npm run build` و Output: `dist`)
- Environment variables:
  - `NODE_VERSION` = `20` (إعداد على خوادم Cloudflare، لا تثبّت شيئا عندك)
  - `VITE_FB_API_KEY` و`VITE_FB_AUTH_DOMAIN` و`VITE_FB_PROJECT_ID` و`VITE_FB_APP_ID`
  - `FB_PROJECT_ID` = معرّف المشروع
  - `FIREBASE_SA` = محتوى ملف المفتاح كاملا، واختر النوع Secret

بعد النشر: Firebase > Authentication > Settings > Authorized domains > أضف رابط `pages.dev` ودومينك.

## 4. أول مدير
1. في الموقع سجّل حسابا ببريدك.
2. Firebase > Authentication > Users: انسخ User UID.
3. Firestore > Data > Start collection: اسمها `admins`، و Document ID هو الـ UID، وأضف حقلا مثل `ok` = `true`.
4. اخرج وادخل من جديد. في لوحة المدير املأ واتساب ومعلومات الدفع واضغط زر الحفظ وتحميل الألعاب.

## ملاحظات
- الصوت يأتي من المتصفح. يمكنك رفع ملفات MP3 إلى `public/audio` (مثل `color_red_en.mp3`).
- غير موجود بعد: ألعاب أخرى، محرر المحتوى، حذف الطفل وتغيير كوده، الإشعارات، الرسومات، صوت الدارجة.
- الطفل يستطيع تقنيا زيادة فراولاته واحدة في كل طلب. حد عدد الأطفال قد يُتجاوز بطلبات متزامنة.
- احذف وثائق `rateLimits` من حين لآخر.
