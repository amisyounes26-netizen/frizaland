# Frizaland 🍓 (النسخة الأولى)

## التشغيل (Node 20 أو أحدث)
1. `npm install`
2. في Firebase: أنشئ مشروعا، فعّل Email/Password، وأنشئ Firestore.
3. انسخ `.env.example` إلى `.env.local` واملأه من إعدادات تطبيق الويب.
4. نزّل مفتاح Service Account واحفظه باسم `service-account.json` (لا ترفعه إلى GitHub).
5. إذا كان معرّف مشروعك ليس `frizaland` فعدّله في `wrangler.toml`.
6. `npx firebase-tools login` ثم `npx firebase-tools deploy --only firestore --project YOUR_ID`
7. ضع رقم واتساب ومعلومات الدفع في `scripts/seed.ts` ثم `npm run seed`
8. انسخ `.dev.vars.example` إلى `.dev.vars` وضع فيه المفتاح.
9. `npm run preview:full` (الأمر `npm run dev` لا يشغّل `/api`).
10. سجّل حسابا في الموقع ثم `npm run make-admin -- you@example.com` وأعد الدخول.

## الصوت (اختياري)
`pip install edge-tts` ثم `npm run voiceover`. بدونه يستعمل المتصفح صوته الخاص.

## النشر على Cloudflare Pages
ابن المشروع بـ `npm run build` (أمر البناء)، والمخرج `dist`. أضف متغيرات `VITE_FB_*` وسرّ `FIREBASE_SA`.
أضف الدومين في Firebase Authentication > Authorized domains.

## غير موجود بعد
الألعاب الأخرى، محرر المحتوى والإحصائيات، تغيير كود الطفل وحذفه، إشعارات الوالدين،
الرسومات الحقيقية، الصوت بالدارجة، باقي المفردات، صفحات FAQ والاتصال.

## حدود معروفة
- الطفل يستطيع تقنيا زيادة فراولاته (واحدة في كل طلب) دون لعب.
- حد عدد الأطفال قد يُتجاوز بطلبات متزامنة.
- وثائق `rateLimits` تتراكم؛ احذفها دوريا.
