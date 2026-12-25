# العلاقات
```mermaid
erDiagram
User ||--o{ Login : user
User ||--o{ Audit : user
Teacher ||--o{ Teaching : teacher
Subject ||--o{ Teaching : subject
Subject ||--o{ Team : subject
Teacher ||--o{ Team : teacher
Team ||--o{ Enrollment : team
Student ||--o{ Enrollment : student
Team ||--o{ Lesson : team
Teacher ||--o{ Lesson : teacher
Subject ||--o{ Lesson : subject
Lesson ||--o{ Attendance : lesson
Student ||--o{ Attendance : student
Student ||--o{ Pack : student
Subject ||--o{ Pack : subject
Team ||--o{ Pack : team
Attendance ||--o{ Credit : attendance
Pack ||--o{ Credit : pack
Pack ||--o| Charge : pack
Charge ||--o{ Payment : charge
Method ||--o{ Payment : method
Lesson ||--o| Payable : lesson
Teacher ||--o{ Payable : teacher
Teacher ||--o{ Payout : teacher
Method ||--o{ Payout : method
Method ||--o{ Expense : method
```
ربط المجموعة بالاشتراك اختياري.