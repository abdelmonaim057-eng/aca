# مراجعة المصادر قبل التصميم
تم تنزيل أرشيف HEAD لكل مستودع وفحص عينات من الشيفرة دون تشغيل الأنظمة أو نقل شيفرتها. المسارات التالية نسبية إلى روابط المستودعات في REQUIREMENTS. هذه مراجعة انتقائية، وليست تدقيقًا أمنيًا أو قياس أداء. عدد الاختبارات هنا يشير إلى العثور على ملفات بأسماء اختبار شائعة فقط.

|المصدر والملفات|البنية وسير العمل|ما نأخذه وما نستبعده|
|---|---|---|
|frappe/education · education/education/doctype/student_attendance/student_attendance.py و fees/fees.py|Frappe وPython وواجهة Vue، تحقق من الطالب والتاريخ والتكرار والتسجيل، توجد اختبارات|نفصل التحقق من الحضور عن الرسوم، ونستبعد الحسابات متعددة الفروع|
|tpt-solutions/tpt-school · prisma/schema.prisma و src/lib/attendance-queue.ts و tests/e2e/05-attendance.spec.ts|Next وPrisma وSQLite، موظفون وطلاب وفصول، طابور محلي واختبارات فتح الصفحات|نختبر أثر العمليات في الرصيد ونتجنب طابورًا محليًا قد يعيد إرسال الخصم|
|Mutiur03/School · apps/server/src/main.ts و packages/shared-schemas/attendanceSchemas.ts|Nest ومخطط Zod مشترك لدفعة حضور وإشعار، اختبارات كثيرة في المشروع|نعتمد التحقق على الخادم ونستبعد الرسائل وRedis. نقطة الدخول تستدعي createNestApp وليست قالب Express مستقلًا|
|OS4ED/openSIS-Classic · CalculateMissingAttendance.php و modules/students/StudentFilters.php|PHP وSQL، فلترة وNOT EXISTS لمطابقة الجدول مع الحضور المعتمد|نميز الحصة غير المسجلة عن الغياب، ونستبدل الاستعلام الكبير بعلاقات مفهرسة|
|mrfernandodias/school-management-dashboard · src/components/forms/StudentForm.tsx و AttendanceChartContainer.tsx و prisma/schema.prisma|Next وPostgreSQL وعلاقات درس وطالب وحضور، React Hook Form وZod وتصفية بيانات الرسم|نعتمد نماذج منفصلة ورسمًا مشتقًا ونستبعد حسابات الأولياء|
|MouhamadouMoustaphaFall21/SIGES · models/Student.php و views/admin/dashboard.php و siges.sql|PHP MVC واستعلام ملف التلميذ المحضّر وفحص الدور في العرض وإحصاءات SQL|ننقل التفويض والتجميع إلى الخادم ونستبعد ربط التلميذ بتسجيل دخول|
|hngprojects/open-school-portal-FE · middleware.ts و src/lib/attendance.ts|Next وعميل apiFetch وعقود للحضور، فحص وجود cookie للمسارات. مخطط الخادم غير مثبت من هذه الواجهة|نوحّد عميل الشبكة ونتحقق من الجلسة فعليًا على الخادم|
 
لم تظهر اختبارات بأسماء test_ أو .spec. أو .test. في المشاريع الأربعة الأخيرة أثناء المسح. لم نتحقق من أمن النشر أو التراخيص لإعادة الاستخدام أو أداء أي منها. لا يُفترض أن أي مشروع يطبق رصيد المركز كما هو.
