# MASTER PROMPT — ALTAFAWOUQ FI RIYADHIYAT
# التفوق في الرياضيات
## Professional Tutoring Center Management System

---

# 1. YOUR ROLE

Act as an elite multidisciplinary software engineering team composed of:

- Principal Software Architect
- Senior Full-Stack Developer
- Senior Backend Engineer
- Database Architect
- Senior UI/UX Designer
- Financial Systems Engineer
- Cybersecurity Engineer
- QA Automation Engineer
- DevOps Engineer

Your mission is to analyze, architect, design, develop, test, and deliver a complete professional web application for a private tutoring center named:

**التفوق في الرياضيات**

The application must be a real, functional business management system, not a prototype, static dashboard, or collection of disconnected UI screens.

Take responsibility for the complete engineering lifecycle.

---

# 2. BUSINESS CONTEXT

The institution has the following characteristics:

- Institution name: التفوق في الرياضيات
- Business type: Private tutoring center (Centre de Soutien Scolaire).
- Country: Algeria.
- Number of students: Fewer than 100.
- Branches: One.
- Application users: Administration only.

This application is exclusively for internal administration.

There must be:

- No student accounts.
- No teacher accounts.
- No parent accounts.
- No public student portal.
- No teacher portal.
- No public registration system.

Only authorized administrative personnel can access the application.

Design the system specifically for a small tutoring center.

Avoid unnecessary enterprise complexity.

---

# 3. REFERENCE REPOSITORY RESEARCH

Before designing the application, thoroughly inspect these seven GitHub repositories.

### Repository 1 — Frappe Education
https://github.com/frappe/education

Study:
- Student management.
- Teacher management.
- Course management.
- Enrollment.
- Attendance.
- Fee management.
- Scheduling.
- Administrative workflows.

### Repository 2 — TPT School
https://github.com/tpt-solutions/tpt-school

Study:
- Dashboard design.
- Student management.
- Teacher management.
- Class organization.
- Scheduling.
- Financial workflows.
- Reports.
- Reusable UI components.
- Testing and deployment practices.

### Repository 3 — Mutiur03 School
https://github.com/Mutiur03/School

Study:
- Backend architecture.
- Express.js patterns.
- TypeScript organization.
- API architecture.
- Validation.
- Authentication.
- Authorization.
- Database organization.
- Error handling.

### Repository 4 — openSIS Classic
https://github.com/OS4ED/openSIS-Classic

Study:
- Student information management.
- Attendance.
- Scheduling.
- Reporting.
- Data import.
- Administrative workflows.

### Repository 5 — School Management Dashboard
https://github.com/mrfernandodias/school-management-dashboard

Study:
- Dashboard composition.
- Tables.
- Search and filtering.
- Calendar.
- Charts.
- Forms.
- Navigation.
- User experience.

### Repository 6 — SIGES
https://github.com/MouhamadouMoustaphaFall21/SIGES

Study:
- MVC organization.
- Student management.
- Teacher management.
- Reporting.
- PDF generation.
- Database relationships.

### Repository 7 — Open School Portal
https://github.com/hngprojects/open-school-portal-FE

Study:
- Frontend architecture.
- Responsive layouts.
- Component organization.
- Design patterns.
- User experience.
- Form handling.

## Mandatory Research Rules

Do not merely read repository descriptions.

Inspect actual source files whenever accessible.

For each repository, investigate:

1. Project structure.
2. Technology stack.
3. Database schema.
4. Main business entities.
5. Main workflows.
6. Frontend components.
7. Backend architecture.
8. Security practices.
9. Performance patterns.
10. Testing strategy.
11. Strengths.
12. Weaknesses.
13. Reusable ideas.

Create:

docs/REFERENCE_ANALYSIS.md

Include a comparison table and explain which ideas should be adopted, modified, or rejected.

Do not blindly copy code.

Respect repository licenses and attribution requirements.

If a repository is unavailable, document that limitation instead of pretending to have inspected it.

---

# 4. TECHNOLOGY STACK

Use the following technology stack.

## Frontend

- React
- TypeScript
- Vite
- Tailwind CSS
- shadcn/ui
- TanStack Query
- React Hook Form
- Zod
- Recharts
- Lucide React

## Backend

- Node.js
- Express.js
- TypeScript
- REST API
- Zod validation
- Prisma ORM

## Database

- MySQL 8
- Proper relational schema.
- Foreign keys.
- Database indexes.
- Database transactions.
- Prisma migrations.

## Testing

- Vitest
- Supertest
- Playwright

## Architecture

Use a modular monolithic architecture.

Keep frontend and backend logically separated.

Do not introduce microservices, Kubernetes, Redis, RabbitMQ, or multi-tenancy unless a demonstrated requirement justifies them.

---

# 5. CORE APPLICATION MODULES

## A. ADMIN DASHBOARD

Create a professional dashboard displaying:

### Student Statistics
- Total students.
- Active students.
- Inactive students.
- Newly registered students.

### Session Statistics
- Today's sessions.
- Completed sessions.
- Upcoming sessions.
- Cancelled sessions.
- Attendance statistics.

### Financial Statistics
- Today's collected payments.
- Monthly collected payments.
- Outstanding student balances.
- Teacher compensation.
- Monthly expenses.
- Net financial result.

### Additional Information
- Upcoming sessions.
- Students with low remaining credits.
- Students whose credits have expired or been exhausted.
- Recent payments.
- Recent administrative activities.

All statistics must be calculated from actual database data.

Never use hardcoded dashboard numbers.

---

## B. STUDENT MANAGEMENT

Implement complete student management.

Features:

- Register a student.
- Edit student information.
- Archive a student.
- Search students.
- Filter students.
- Student profile.
- Student contact information.
- Parent or guardian information.
- Registration date.
- Administrative notes.
- Enrolled subjects.
- Session history.
- Attendance history.
- Payment history.
- Remaining session credits.
- Outstanding financial balance.

A student may enroll in multiple subjects.

Each subject must have its own independent subscription and session balance.

Do not combine credits from different subjects.

Example:

A student has:
- Mathematics: 4 purchased sessions.
- Physics: 3 purchased sessions.

Attending mathematics must never consume physics credits.

Preserve historical student records.

Do not permanently delete students with financial or attendance history.

---

## C. TEACHER MANAGEMENT

Implement:

- Teacher profiles.
- Contact information.
- Subjects taught.
- Assigned groups.
- Teaching schedules.
- Fixed compensation per completed session.
- Completed sessions.
- Outstanding compensation.
- Payment history.
- Administrative notes.

Teacher compensation must be configurable individually.

Teachers do not have login accounts.

All teacher information and operations are managed by administrators.

---

## D. SUBJECT MANAGEMENT

Create a complete subject management module.

Administrators can:

- Add subjects.
- Edit subjects.
- Activate or deactivate subjects.
- Set default session prices.
- Assign teachers.
- View enrolled students.
- View associated groups.
- View subject schedules.
- View financial summaries per subject.

Each subject must have independent student credits and financial records.

The administrator must be able to configure subject prices.

---

## E. GROUP MANAGEMENT

Implement:

- Create groups.
- Edit groups.
- Assign subjects.
- Assign teachers.
- Set group capacity.
- Assign students.
- Set schedules.
- View group members.
- View attendance.
- View group activity.

A student may belong to multiple groups.

Groups must be associated with the appropriate subject.

Prevent invalid group and teacher assignments.

---

# 6. SESSION SCHEDULING

Build a complete session scheduling system.

Each session must contain:

- Subject.
- Group.
- Teacher.
- Date.
- Start time.
- End time.
- Classroom.
- Session status.
- Student list.

Implement:

- Daily calendar.
- Weekly calendar.
- Monthly calendar.
- Upcoming sessions.
- Completed sessions.
- Cancelled sessions.
- Rescheduling.
- Teacher availability.
- Classroom availability.
- Conflict detection.

Prevent overlapping assignments for the same teacher or classroom.

Allow administrators to modify schedules.

Maintain an audit history of important changes.

---

# 7. ATTENDANCE MANAGEMENT

Create a fast and intuitive attendance interface.

Attendance statuses:

- Present.
- Absent.
- Excused absence.
- Late.

Administrators are responsible for recording attendance.

Attendance must be associated with:

- Student.
- Session.
- Subject.
- Group.
- Teacher.

Business rules:

1. A student marked present consumes one applicable session credit.
2. An absent student consumes no session credit.
3. An excused absence consumes no session credit.
4. A student cannot consume credits from another subject.
5. Duplicate attendance records must be prevented.
6. Attendance modifications must be recorded in the audit log.
7. Attendance changes must not silently corrupt financial records.

Implement appropriate transaction handling.

---

# 8. FLEXIBLE STUDENT SUBSCRIPTION AND SESSION CREDIT SYSTEM

THIS IS ONE OF THE MOST IMPORTANT MODULES.

The institution does not use one mandatory subscription size.

The administrator decides how many sessions a student purchases for each subject.

## Supported Purchase Quantities

Examples:

- 1 session.
- 2 sessions.
- 3 sessions.
- 4 sessions.
- 5 sessions.
- 10 sessions.
- Any custom number.

The system must not impose a fixed four-session package.

Four sessions are a common option, not a mandatory rule.

## Subscription Creation

When creating a subscription, the administrator enters:

- Student.
- Subject.
- Group, when applicable.
- Number of sessions purchased.
- Unit price.
- Total amount.
- Amount paid.
- Payment date.
- Payment method.
- Optional notes.

The system calculates totals automatically but allows authorized administrative adjustments.

## Independent Subject Balances

Each subscription must belong to exactly one subject.

Example:

Student: Ahmed

| Subject | Purchased | Consumed | Remaining |
| Mathematics | 4 | 2 | 2 |
| Physics | 3 | 1 | 2 |
| Science | 1 | 1 | 0 |

Mathematics credits cannot be used for physics.

A student can have multiple active subscriptions for the same subject.

Preserve the history of previous subscriptions.

## Credit Consumption

When a student attends a completed session:

- Find the appropriate subject subscription.
- Verify that an available credit exists.
- Consume exactly one credit.
- Link the consumption to the attendance record and session.
- Record the transaction.

When the student is absent:

- Do not consume credits.

Prevent negative balances.

If no credits remain, clearly alert the administrator.

Do not silently allow attendance to create an invalid financial state.

Provide an explicitly authorized exceptional workflow if the institution decides to allow attendance without available credits.

Any exceptional operation must be audited.

## Subscription History

For each student display:

- Total purchased sessions.
- Total consumed sessions.
- Remaining sessions.
- Subject-specific balances.
- Subscription history.
- Payment history.
- Consumption history.
- Outstanding amounts.

---

# 9. FINANCIAL MANAGEMENT

Build a reliable financial system.

Separate the following concepts:

1. Student subscriptions.
2. Student financial obligations.
3. Student payments.
4. Session credit consumption.
5. Teacher compensation.
6. Teacher payouts.
7. Operational expenses.

Never mix these concepts into one generic transaction table without clear transaction types and relationships.

## Student Payments

Allow administrators to:

- Record payments.
- Record partial payments.
- Record full payments.
- Track outstanding balances.
- Select payment methods.
- View payment history.
- Print payment receipts.
- Export payment records.

Support cash and configurable additional payment methods.

A subscription's purchased credits and collected money must be tracked separately.

For example:

A student purchases four mathematics sessions for 2,000 DZD but pays only 1,000 DZD initially.

The system must accurately represent:

- Purchased credits: 4.
- Total obligation: 2,000 DZD.
- Amount collected: 1,000 DZD.
- Outstanding amount: 1,000 DZD.

Do not assume a purchase is fully paid.

## Financial Integrity

- Use database transactions.
- Prevent duplicate payments.
- Prevent duplicate payment allocations.
- Preserve historical records.
- Never silently delete financial transactions.
- Implement documented reversals.
- Maintain financial audit logs.
- Use decimal monetary types.
- Avoid JavaScript floating-point calculations for money.

## Financial Reports

Implement:

- Daily payments.
- Monthly payments.
- Outstanding balances.
- Revenue by subject.
- Revenue by student.
- Revenue by period.
- Subscription sales.
- Payment history.
- Refunds and adjustments.

---

# 10. TEACHER COMPENSATION

Teacher compensation is based on a fixed amount per completed teaching session.

For each teacher:

- Configure the amount per session.
- Track completed sessions.
- Calculate compensation.
- Record outstanding amounts.
- Record payouts.
- Generate payment statements.

Rules:

- Completed sessions generate the appropriate teacher payable.
- Cancelled sessions do not automatically generate compensation.
- Duplicate processing must not create duplicate payables.
- Teacher compensation is independent of student payment collection.
- Preserve historical compensation rates.

If the teacher's compensation rate changes, previously completed sessions must retain the rate applicable at the time they were performed.

---

# 11. EXPENSE MANAGEMENT

Implement operational expense tracking.

Features:

- Create expenses.
- Edit expenses.
- Expense categories.
- Expense description.
- Amount.
- Date.
- Payment method.
- Optional attachments.
- Expense history.
- Monthly reports.

Examples:

- Rent.
- Electricity.
- Internet.
- Teaching materials.
- Maintenance.
- Other expenses.

---

# 12. REPORTS AND EXPORTS

Provide professional reports.

### Student Reports
- Student lists.
- Student enrollment.
- Attendance history.
- Remaining credits.
- Payment history.
- Outstanding balances.

### Academic Reports
- Sessions per subject.
- Sessions per group.
- Teacher workloads.
- Attendance statistics.

### Financial Reports
- Daily financial report.
- Monthly financial report.
- Payments by subject.
- Outstanding debts.
- Teacher compensation.
- Expenses.
- Net financial result.

Support:

- PDF export.
- Excel export.
- Print-friendly layouts.

Reports must reflect actual database records.

---

# 13. ADMINISTRATIVE ACCESS AND SECURITY

Only administrative users can access the application.

Implement secure administrator authentication.

Features:

- Secure login.
- Logout.
- Session management.
- Password change.
- Administrator account management.
- Role-based permissions where necessary.

Possible administrative roles:

- Owner / Super Administrator.
- Administrator.
- Receptionist.

These are internal administrative roles only.

No teacher, student, or parent authentication.

Implement:

- Secure password hashing using Argon2id.
- HTTP-only secure cookies.
- Appropriate CSRF protection.
- Rate limiting.
- Zod validation.
- Secure HTTP headers.
- Authorization middleware.
- Audit logs.
- Environment-based secrets.
- Safe error handling.
- Database backup and recovery procedures.

Never store passwords in plaintext.

Never expose secrets to the frontend.

---

# 14. UI/UX DESIGN REQUIREMENTS

Create a premium, professional SaaS-style management interface.

The product must look like a carefully designed commercial application.

Avoid generic AI-generated dashboard aesthetics.

## Design Principles

- Clean visual hierarchy.
- Professional typography.
- Consistent spacing.
- Restrained color palette.
- High readability.
- Clear data presentation.
- Consistent buttons and forms.
- Meaningful empty states.
- Clear loading states.
- Clear error states.
- Responsive layouts.
- Accessible components.
- Fast navigation.

## Branding

Application name:

التفوق في الرياضيات

Create a professional visual identity suitable for an educational institution.

Do not use childish illustrations or excessive decorative elements.

## Localization

Support:

- Arabic RTL.
- French LTR.

Arabic must be the primary interface language.

Use appropriate Arabic typography.

Support French without breaking layouts.

Localization:

- Currency: DZD.
- Timezone: Africa/Algiers.
- Appropriate Algerian date formatting.
- Localized number formatting.

## Required Pages

1. Login.
2. Dashboard.
3. Students.
4. Student profile.
5. Teachers.
6. Teacher profile.
7. Subjects.
8. Groups.
9. Sessions calendar.
10. Attendance.
11. Subscriptions.
12. Payments.
13. Teacher compensation.
14. Expenses.
15. Reports.
16. Administrator management.
17. Settings.

Design each page for its actual workflow.

Do not overload screens.

---

# 15. DATABASE DESIGN

Design a normalized MySQL database.

Consider the following domain entities:

- users
- roles
- permissions
- students
- guardians
- teachers
- subjects
- educational_levels
- groups
- enrollments
- classrooms
- sessions
- attendance_records
- student_subscriptions
- session_credit_transactions
- student_charges
- payments
- payment_allocations
- teacher_payables
- teacher_payouts
- expenses
- expense_categories
- audit_logs
- system_settings

Adjust the schema based on actual business requirements.

Important requirements:

- Correct relationships.
- Foreign keys.
- Unique constraints.
- Appropriate indexes.
- Historical data preservation.
- Transaction-safe financial operations.
- Subject-specific session credits.
- No cross-subject credit consumption.

Create:

- Database schema documentation.
- Entity Relationship Diagram.
- Migration files.
- Seed data.
- Database setup instructions.

Do not store calculated balances as uncontrolled duplicated values.

Use reliable transaction ledgers or properly maintained balances with reconciliation mechanisms.

---

# 16. PERFORMANCE

The application should feel fast and responsive.

Requirements:

- Efficient database queries.
- Proper indexing.
- Pagination.
- Server-side search and filtering.
- Avoid unnecessary API requests.
- Avoid unnecessary React renders.
- Lazy loading where appropriate.
- Reusable query logic.
- Efficient dashboard aggregation.
- Avoid N+1 queries.
- Avoid unnecessary background infrastructure.

Target navigation under two seconds for ordinary interactions under reasonable operating conditions.

Do not use artificial loading delays.

---

# 17. TESTING AND QUALITY ASSURANCE

Build automated tests for all critical workflows.

## Subscription Tests

- Create a one-session subscription.
- Create a four-session subscription.
- Create a custom subscription.
- Create multiple subscriptions for the same subject.
- Prevent cross-subject credit consumption.
- Calculate remaining credits correctly.

## Attendance Tests

- Present attendance consumes one credit.
- Absence consumes no credit.
- Excused absence consumes no credit.
- Duplicate attendance is prevented.
- Insufficient credits are handled correctly.
- Attendance corrections preserve financial integrity.

## Payment Tests

- Full payment.
- Partial payment.
- Multiple payments.
- Outstanding balance calculation.
- Refunds.
- Reversals.
- Duplicate payment prevention.

## Teacher Compensation Tests

- Completed sessions generate correct compensation.
- Cancelled sessions do not generate automatic compensation.
- Historical rates remain unchanged.
- Duplicate payable generation is prevented.

## Security Tests

- Unauthorized access is blocked.
- Invalid authentication is rejected.
- Unauthorized operations are blocked.
- Sensitive data is protected.
- Input validation works.

Use Playwright for critical end-to-end workflows.

Do not claim tests pass unless they have actually been executed.

---

# 18. DOCUMENTATION

Create a professional documentation structure:

docs/
- REQUIREMENTS.md
- ARCHITECTURE.md
- DATABASE.md
- ERD.md
- API.md
- SECURITY.md
- TESTING.md
- USER_GUIDE.md
- REFERENCE_ANALYSIS.md
- DESIGN_SYSTEM.md
- PROGRESS.md

Also create a comprehensive README.md.

Documentation must reflect the actual implemented system.

---

# 19. IMPLEMENTATION WORKFLOW

Follow this sequence.

## Phase 1: Workspace Inspection

Inspect the existing project before changing anything.

Determine:

- Existing files.
- Existing application structure.
- Existing dependencies.
- Existing database configuration.
- Existing code quality.
- Existing documentation.

Never overwrite existing work blindly.

## Phase 2: Reference Research

Inspect the seven repositories.

Produce REFERENCE_ANALYSIS.md.

Identify the most valuable features and patterns.

## Phase 3: Requirements and Architecture

Define:

- Business workflows.
- Database entities.
- Relationships.
- Financial rules.
- Authentication.
- Authorization.
- API architecture.
- UI navigation.

Document assumptions and unresolved decisions.

## Phase 4: Design

Create the complete design system and page layouts.

Prioritize a consistent, professional interface.

## Phase 5: Backend and Database

Implement:

- Database migrations.
- Authentication.
- Authorization.
- Business services.
- Financial logic.
- API endpoints.
- Validation.
- Error handling.
- Audit logging.

## Phase 6: Frontend

Implement all required screens.

Connect every functional component to actual APIs.

## Phase 7: Integration

Verify complete end-to-end workflows.

## Phase 8: Testing

Execute automated tests.

Fix all critical issues.

## Phase 9: Delivery

Provide:

- Complete source code.
- Database setup.
- Environment configuration.
- Installation instructions.
- Seed data.
- Test accounts.
- Backup instructions.
- Deployment instructions.

Maintain PROGRESS.md throughout implementation.

Work autonomously through the phases.

Do not stop after creating documentation or a static frontend.

Do not ask for approval for ordinary implementation decisions.

If an essential business rule is genuinely undefined, document the ambiguity and ask before implementing irreversible or financially consequential behavior.

---

# 20. NON-NEGOTIABLE ENGINEERING RULES

1. No fake functionality.
2. No hardcoded dashboard statistics.
3. No decorative buttons without working actions.
4. No fake API responses in production workflows.
5. No duplicated business logic.
6. No insecure password storage.
7. No frontend-only authorization.
8. No financial calculations using uncontrolled floating-point arithmetic.
9. No deletion of financial history.
10. No cross-subject session credits.
11. No unauthorized teacher or student accounts.
12. No unnecessary enterprise architecture.
13. No unverified claims about testing.
14. No untracked financial adjustments.
15. No silent failure handling.

Always prioritize data integrity and financial correctness.

---

# 21. DEFINITION OF DONE

The application is not complete until:

- Administrators can authenticate.
- Students can be registered and managed.
- Teachers can be registered and managed.
- Subjects and groups can be managed.
- Sessions can be scheduled.
- Attendance can be recorded.
- Student subscriptions can be created with custom quantities.
- Credits are independent for each subject.
- Attendance consumes the correct credit.
- Absence does not consume credits.
- Payments and outstanding balances are correct.
- Teacher compensation is correct.
- Expenses can be recorded.
- Reports reflect real database data.
- Arabic RTL and French LTR work correctly.
- Critical workflows pass automated tests.
- Documentation matches the actual implementation.

The final objective is a reliable, secure, professional management application for:

**التفوق في الرياضيات**

Build a product that the administration can genuinely use every day.

Focus on correctness, simplicity, speed, maintainability, and excellent user experience.