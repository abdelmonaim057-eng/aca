# التفوق في الرياضيات
تطبيق ويب داخلي لمركز دعم واحد. واجهة عربية وفرنسية، قاعدة MySQL 8، خادم Express يقدّم الواجهة المبنية وواجهات API من النطاق نفسه. لا توجد حسابات للتلاميذ أو الأولياء أو الأساتذة.

## أول تشغيل
استخدم Node.js 24.24 أو إصدارًا أحدث يدعم crypto.argon2 وMySQL 8.0. أنشئ قاعدة فارغة بترميز utf8mb4 ومستخدمًا مخصصًا لها. يمكن البدء بقاعدة اسمها center_demo للتجربة. من مجلد المشروع في PowerShell شغّل الأوامر التالية.

~~~powershell
Copy-Item .env.example .env
notepad .env
~~~

ضع بيانات الاتصال في DATABASE_URL مع ترميز محارف كلمة المرور الخاصة داخل الرابط. مثال توضيحي لتنسيق الرابط فقط في .env.example. اترك ORIGIN مطابقًا تمامًا للعنوان الذي ستفتحه. ثم نفّذ

~~~powershell
npm ci
npx prisma generate
npx prisma migrate deploy
npm run build
$env:ADMIN_PASSWORD = Read-Host -MaskInput "Owner password (12-128 characters)"
npm run seed
Remove-Item Env:ADMIN_PASSWORD
npm start
~~~

يتطلب MaskInput إصدار PowerShell 7.1 أو أحدث. في Bash استخدم cp بدل Copy-Item و read -rs ADMIN_PASSWORD ثم export ADMIN_PASSWORD قبل npm run seed و unset ADMIN_PASSWORD بعده. افتح http://127.0.0.1:3000 بالحساب owner وكلمة المرور التي اخترتها. يرفض seed العمل إذا وُجد حساب، فلا يغيّر كلمة مرور قائمة.

## التجربة
لإضافة ثمانية تلاميذ وهميين ومعاملات تجريبية نفّذ npm run demo مرة واحدة بعد seed وقبل إدخال أي بيانات، على قاعدة منفصلة ينتهي اسمها بـ _demo فقط. ابدأ بقاعدة جديدة للاستخدام الحقيقي. راجع docs/USER_GUIDE.md وdocs/TESTING.md.

## التشغيل المستمر
عند كل تحديث خذ نسخة احتياطية ثم نفّذ npm ci و npx prisma generate و npx prisma migrate deploy و npm run build وأعد تشغيل npm start. شغّل الخدمة بحساب نظام محدود وأمام وكيل HTTPS داخلي على الجهاز نفسه مع ORIGIN مثل https://center.example.org دون مسار. اترك HOST محليًا. راجع docs/SECURITY.md قبل التعامل مع بيانات التلاميذ. لا ترفع .env ولا تفتح منفذ MySQL للإنترنت.

## نطاق النسخة
هذه نسخة قابلة للتشغيل محليًا، لم تُنشر على خادم المركز. راجع docs/PROGRESS.md للقيود والافتراضات قبل الاعتماد المحاسبي.
