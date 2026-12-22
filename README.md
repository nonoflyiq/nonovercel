# NONO: طريقة التشغيل على Vercel
1. ارفع هذا المجلد على GitHub، وبعدين من vercel.com اختار Add New > Project واستورده.
2. من تبويب Storage (أو Marketplace) ضيف Upstash Redis واربطه بالمشروع.
3. من Settings > Environment Variables ضيف:
   - ADMIN_PASSWORD : كلمة سر قوية للوحة التحكم
   - ANTHROPIC_API_KEY : مفتاح من platform.claude.com (لقراءة الجواز، وعليه كلفة)
4. سوي Redeploy.

تطبيق الزبون: https://اسم-مشروعك.vercel.app
لوحة التحكم: https://اسم-مشروعك.vercel.app/admin.html
