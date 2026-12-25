# واجهة JSON
النطاق هو ORIGIN. تحتاج الكتابة إلى Origin مطابق وContent-Type application/json وcookie بعد الدخول.

|المسار|الوظيفة|
|---|---|
|POST /api/login|name وpassword، يعيد cookie باسم sid|
|POST /api/logout|جسم فارغ {} لإبطال الجلسة|
|GET /api/state|لقطة الجداول، me وversion وآخر 60 عملية. بيانات الحسابات وتفاصيل التدقيق للمالك|
|GET /api/students?q=&page=1|12 تلميذًا مع count. يمكن إضافة active=true أو false|
|GET /api/expenses/1|بيانات مصروف مع مرفقه للمالك|
|POST /api/{kind}|عملية واحدة من forms في shared.ts أو attendance أو cancel|

كل عملية كتابة بعد الدخول تحمل key وهو UUID جديد لنفس العملية المنطقية وversion من آخر قراءة وdata بحسب المخطط وid عند التعديل. تعيد id وversion. المثال التالي لاعتماد الحصة 12 للتلميذين 5 و8.

~~~json
{"key":"cadcffb4-61c0-4709-8482-7a0e85115a57","version":19,"id":12,"data":{"5":"late","8":"excused"}}
~~~

أرسل المثال إلى POST /api/attendance بعد استبدال المعرّفات والنسخة بالموجود فعليًا. حالات الحضور present وlate وabsent وexcused. يتطلب cancel معرّف درس مبرمج وdata فارغة. الأموال نص عشري بنقطة وتاريخ يوم محلي YYYY-MM-DD والوقت HH:mm. الحالات 400 للتحقق، 401 للجلسة، 403 للصلاحية، 409 للتعارض وقواعد العمل، 429 للحد، 500 لخطأ غير متوقع. لا تعاود الإرسال بمفتاح جديد قبل مراجعة السجل.
