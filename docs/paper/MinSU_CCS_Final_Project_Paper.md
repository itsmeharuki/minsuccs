# MinSU CCS: A CMS-Integrated College Website and Student Services Portal

Business Proposal, System Requirements Specification and System Design

Mindoro State University – Main Campus — College of Computer Studies

Jeremie Bacay (BSIT III – F1); John Joshua M. Escarez (BSIT III – F2); Jonash C. Ramirez (BSIT III – F3)

Instructor: [Instructor’s name]  
Submission: [Submission date]

## Abstract

MinSU CCS is a responsive college website and student services portal developed for the College of Computer Studies of Mindoro State University – Main Campus. It combines a public information website, native Statamic content management, verified student registration, role-based administration and a relational fines ledger. The application addresses the design need for consistent college information and controlled access to personal student services within one maintained platform. Laravel provides application services, authentication and authorization; React, TypeScript and Inertia.js 2 provide the public and student interfaces. Statamic manages editorial information, while student identities, approvals, fines and audit records remain in a separate relational domain.

This paper presents a business proposal, a System Requirements Specification and system design documents based on the supplied final-project guide and the current repository. Email-based verification is the primary external integration, with opt-in Web Push as an additional integration. A proposed institutional subscription and implementation-support model explains how a managed version could generate income without treating student fines as business revenue. Context, use case, architecture and entity-relationship diagrams, a schema dictionary and interface wireframes describe the design. Documented functional and responsive checks support the implementation discussion. Institutional acceptance, external-service delivery, performance benchmarks and business viability still require validation.

Keywords: college portal; content management system; Laravel; Statamic; system integration; student services.

### Document basis

The implementation snapshot is 12 November 2026. Existing code and recorded verification establish implementation status; commercial pricing and service targets are identified as proposals. The paper does not report a respondent survey or claim institutional approval. The course guide does not prescribe a citation style or page format; this copy uses A4 pages, one-inch margins, Times New Roman and numbered references.

## Contents

1. 1. Introduction
2. 1.4 Objectives, scope and limitations
3. 2. Business proposal
4. 2.4 Proposed revenue model
5. 2.5 Operating model and feasibility
6. 3. System Requirements Specification
7. 3.3 Functional requirements: public content and CMS
8. 3.4 Functional requirements: identity and student services
9. 3.5 Functional requirements: fines, reports and integration
10. 3.6 Non-functional requirements
11. 3.7 Representative use case specifications
12. 4. System design: context diagram
13. 4.1 Use case diagram
14. 4.2 Architecture diagram
15. 4.3 Entity-relationship diagram: core services
16. 4.4 Entity-relationship diagram: notifications
17. 4.5 Database schema: identity and registration
18. 4.6 Database schema: fines and semester history
19. 4.7 Database schema: notification and audit operations
20. 4.8 CMS integration and storage design
21. 4.9 Wireframe: public home page
22. 4.10 Wireframe: registration and verification
23. 4.11 Wireframe: native CMS editor
24. 4.12 Wireframe: student fines and history
25. 4.13 Wireframe: Research & Extension
26. 5. Implementation and system integration
27. 5.4 Verification evidence
28. 5.5 Acceptance and operational validation plan
29. 6. Conclusions and recommendations
30. References
31. Appendix A. Guide-to-paper coverage
32. Appendix B. Submission and evidence checklist

## 1. Introduction

### 1.1 Project background

A college information platform serves two different audiences. Visitors need accurate public information about the college, its programs, people, announcements and activities. Approved students and authorized staff need authenticated access to selected services and records. Combining these needs without a clear ownership boundary can expose private information or make routine updates depend on changes to application code.

MinSU CCS separates public editorial information from protected relational records. A designated CMS administrator maintains public pages and images through Statamic. Laravel services enforce student approval, account permissions and access to fines. Public readers receive typed content objects rather than raw CMS or database records. This arrangement allows editorial changes without transferring ownership of student records to the CMS.

### 1.2 Problem statement

The project addresses the following design problem: how can one responsive application provide maintainable college information, verified access to student services and controlled staff workflows while protecting private records? The paper treats this as a software-design need. No survey, processing-time study or claim about an existing institutional manual process is used as evidence.

### 1.3 Project context and significance

The public website includes the About page, academic program information, faculty, announcements, news, events, gallery, ITS officers and Research & Extension. The protected portal adds registration approval, profile management and personal fines visibility. The college mission and program statements supplied by the project owner provide editorial context, rather than proof of formal deployment approval. The project is a departmental information and service application, not an official university-wide student information system [2].

The work also provides a foundation for a proposed managed service for other college departments. That commercial interpretation is developed in Chapter 2 and remains separate from the implemented institutional prototype.

## 1.4 Objectives, scope and limitations

### General objective

To develop and document a CMS-integrated college information and student services platform with secure role-based access, a relational data model and an external integration, together with a proposed sustainable service model aligned with the final-project guide [1].

### Specific objectives

- Provide a responsive public website whose editorial content and approved images can be maintained by the CMS administrator.
- Implement school-email registration, OTP verification and administrative approval before student login.
- Provide authorized management and student-only viewing of fines, including preserved semester history.
- Integrate email verification and optional browser notifications through application-owned services.
- Enforce role, ownership, validation and session controls on the server.
- Document the architecture, data relationships, interface designs and acceptance criteria.
- Propose an institutional subscription and support model whose assumptions can be tested before commercialization.

### Scope boundaries

The implemented scope covers public publishing, student registration and profile services, staff workspaces, fines records, summaries, semester history and notification controls. Payment status is recorded manually; no online payment gateway or automatic collection is implemented. Grade display and teacher/grade-update features were retired by the project owner; stored academic tables do not imply an available grades module. The former student grades route returns 404 [2].

The project is a single-institution application. Tenant provisioning, subscription billing, online checkout, survey-based usability evaluation and guaranteed service levels are outside the current implementation. Production use requires separate institutional, privacy, hosting, licensing, mail and operational acceptance.

## 2. Business proposal

### 2.1 Service concept

The proposed business is a managed college information and student-services platform. Its customer would be an authorized college or department, while visitors, students and assigned staff would be its end users. The existing MinSU CCS application is the reference implementation. Commercial operation would add a service agreement, deployment, onboarding, training, maintenance and support; it would not automatically make the prototype an approved institutional service.

| Stakeholder | Need and proposed value |
| --- | --- |
| College or department | Maintain an identifiable information site and selected student services under an approved operating arrangement. |
| CMS administrator | Update content, photos, officers and activity reports without editing application code. |
| Approved students | Read current information, maintain permitted profile fields and inspect only their own fines and history. |
| Super administrator | Provision staff, review registrations and inspect administrative records through a separate workspace. |
| Society / homeroom treasurers | Work with an institution-wide or assigned-class ledger under server-enforced scope. |

### 2.2 Value proposition

The proposed value is the combination of editable public communication and carefully scoped student services in a maintained departmental application. Content management, identity verification and financial record visibility share one sign-in and design direction while retaining distinct data responsibilities. The system supports more than three major functional modules: editorial publishing; registration and profile management; fines and semester history; and notifications.

### 2.3 Customer validation

Initial validation should involve an authorized department representative, the intended CMS operator and representative students. Interviews and a supervised pilot should test publishing effort, service priorities and willingness to fund ongoing support. No customer interview, purchase agreement or measured market size is claimed in this paper.

## 2.4 Proposed revenue model

A managed deployment could earn a one-time setup fee and a recurring institutional subscription for hosting coordination, updates, backups and support. Training or approved customization could be quoted separately. Students are users rather than the proposed paying customer. Fines belong to the institutional ledger and are not platform subscription revenue. No subscription billing, payment API or automated invoicing is implemented.

| Planning input | Illustrative assumption |
| --- | --- |
| Setup fee | PHP 5,000 per new institution; one-time revenue, excluded from recurring break-even. |
| Monthly service fee | PHP 1,500 per institution. |
| Monthly variable cost | PHP 400 per institution: hosting/storage/backup 250; email allowance 100; domain allowance 50. |
| Monthly fixed allowance | PHP 3,000: maintenance/support allowance 2,500 and shared operating tools/administration 500. |

These numbers are author-created planning assumptions, not vendor quotations, validated prices, current sales or a profitability forecast. They exclude taxes, exceptional support, payment fees and any additional commercial licensing. Actual costs and support capacity must be established before a quotation is offered.

Recurring contribution per institution is PHP 1,500 − PHP 400 = PHP 1,100. Illustrative monthly break-even is ceiling(3,000 ÷ 1,100) = 3 subscribed institutions. At three subscriptions, recurring revenue is PHP 4,500 and modeled operating cost is PHP 4,200, leaving PHP 300 before excluded costs.

| Institutions | Recurring revenue | Modeled cost | Modeled balance |
| --- | --- | --- | --- |
| 1 | PHP 1,500 | PHP 3,400 | PHP −1,900 |
| 3 | PHP 4,500 | PHP 4,200 | PHP 300 |
| 5 | PHP 7,500 | PHP 5,000 | PHP 2,500 |

## 2.5 Operating model and feasibility

The proposed delivery sequence is needs confirmation, institutional approval, an agreed scope, environment preparation, approved data setup, operator training, a supervised pilot and an acceptance decision. A support agreement should identify response hours, exclusions, data responsibilities, backup arrangements and exit procedures. These steps are a proposed operating model rather than completed customer activities.

| Issue | Design response / validation needed |
| --- | --- |
| Institutional fit | Confirm that public academic information and student services satisfy the guide’s business/service interpretation. |
| CMS licensing | The current Core arrangement has one CMS administrator. Review the applicable license before commercial hosting or adding editorial operators. |
| Multiple institutions | Use separate deployments as a planning option. Tenant isolation and SaaS provisioning are not current features. |
| Operating effort | Measure actual support and hosting use during a pilot; revise illustrative cost assumptions. |
| Privacy and governance | Approve permitted records, operators, retention, notices and backup access before real institutional use. |
| Exit and continuity | Specify how the institution receives content, authorized database exports and media at service termination. |

### 2.6 Products and services requirement

The public program catalog, student-service information and activity reports form the institution-facing service information component. The application is not an inventory, shopping-cart or booking system. Acceptance of this departmental service model should be confirmed with the instructor. A future commercial service catalog could describe setup, maintenance and training packages, but such a sales module is not presented as implemented.

Feasibility depends on more than software completion. The proposed service must obtain institutional authority, validated pricing, reliable email and hosting, operator availability and an agreed privacy process. The existing prototype and its test records support technical discussion, not proof of business adoption.

## 3. System Requirements Specification

### 3.1 Purpose and product perspective

This SRS specifies the observable behavior of the implemented MinSU CCS application and separates it from proposed service operation. The system is a Laravel monolith with a public/student React interface, a native Statamic CMS and separate Laravel staff pages. It integrates with an SMTP provider and browser push infrastructure. Public visitors are anonymous; the five authenticated application roles are listed below.

| Actor | Authorized responsibilities | Important restriction |
| --- | --- | --- |
| Visitor | Browse released public content; start student registration. | Cannot read protected student or staff records. |
| Student | Own profile, announcements/events, own fines/history and notification opt-in. | Cannot select another student’s identity or enter staff/CMS pages. |
| Admin | The single CMS operator; editorial publishing, approvals, directory, fines and manual semester reset. | Cannot provision staff or use the super-admin workspace. |
| Super admin | Laravel workspace for staff provisioning, approvals, directory, fines and full audit review. | Cannot enter the native CMS or perform its semester-reset action. |
| Society treasurer | Fines management across year levels and sections; own password. | No publishing, approvals, staff provisioning or grade access. |
| Homeroom treasurer | Fines for assigned year and exact section; own password. | No cross-class ledger access or CMS access. |

### 3.2 Assumptions and dependencies

The institution supplies authorized content and operators. Student enrollment/identity details require review; email ownership alone does not establish institutional eligibility. SMTP delivery, browser permissions, HTTPS, scheduled jobs, persistent storage and approved hosting are operational dependencies. The installed public interface remains usable when optional PWA or notification capabilities are unavailable.

## 3.3 Functional requirements: public content and CMS

| ID | Requirement | Acceptance condition |
| --- | --- | --- |
| FR-01 | The system shall provide public college information, program/faculty pages, announcements, news, events and gallery. | Anonymous requests display only released public/both content; unpublished direct URLs return no protected content. |
| FR-02 | The system shall support keyword search and paginated public listings. | A matching keyword returns relevant records; unmatched terms show an empty state; invalid page input is rejected. |
| FR-03 | The CMS admin shall create, edit, publish, schedule, archive and delete editorial entries. | Native CMS actions persist validated values and public visibility follows release, expiry, audience and archive rules. |
| FR-04 | The CMS admin shall maintain branding, navigation, images, contact data and page introductions. | Saving allowed settings changes the public view without changing application code. |
| FR-05 | The CMS admin shall manage the ITS officer roster. | Names, positions, optional year/section and photos remain editable; rows can be added, removed and ordered, up to 100. |
| FR-06 | The CMS admin shall manage Research & Extension activities. | Entries support type, report, cover, optional additional photos, date and venue; drafts remain private. |

### Content ownership

The eight editorial collections are pages, programs, faculty, announcements, news, events, gallery and research-extension. Site settings and ITS officers are globals. Student records are not editorial entries. Project KUL-AI is owner-supplied demonstration content for the Research & Extension page; its activity date and venue remain unspecified because they were not supplied.

The CMS’s student-management and report links invoke Laravel-owned services through authorized utilities. They do not convert student data into public CMS files. The application’s PageReader and SiteContentReader contracts isolate the public interface from Statamic-specific objects [2].

## 3.4 Functional requirements: identity and student services

| ID | Requirement | Acceptance condition |
| --- | --- | --- |
| FR-07 | Students shall register with an exact @minsu.edu.ph address and required student/profile fields. | Other domains and attempts to assign roles or approval flags are rejected on the server. |
| FR-08 | Registration shall require a session-bound email OTP. | The code is six digits, expires after ten minutes and permits at most five incorrect attempts; invalid challenges cannot create an active account. |
| FR-09 | An admin or super admin shall approve or reject an email-verified applicant. | Pending/rejected/inactive students cannot sign in; rejection requires a reason; reviews are audited and resist repeated decisions. |
| FR-10 | The system shall authenticate eligible accounts and select their permitted workspace. | Login regenerates the session and redirects by role; prohibited workspace requests are denied. |
| FR-11 | A student shall edit permitted personal profile fields. | Own name, year and section can be validated and saved; student ID, school email and program remain protected. |
| FR-12 | The system shall provide protected account/password controls and logout. | Password changes require the current password; logout invalidates the session; sensitive responses are not cached as offline portal pages. |

### Registration state model

Registration progresses from an encrypted, unverified draft to an email-verified pending account and then to an approved or rejected account. Verification does not log the student in. Approval activates access. Unverified drafts are excluded from the normal approval queue and may be pruned after their retention window. Error messages must not claim a successful delivery when the mail operation fails.

## 3.5 Functional requirements: fines, reports and integration

| ID | Requirement | Acceptance condition |
| --- | --- | --- |
| FR-13 | Authorized staff shall record and update validated fines. | Each record links to a student and responsible updater; amount/date/status validation is enforced; treasurer scope applies to reads and writes. |
| FR-14 | A student shall view only their own current fines and archived semester history. | Identity is derived from the authenticated user; altering a request parameter cannot select another student. |
| FR-15 | Only the CMS admin shall manually close/reset a semester’s ledger. | A current-password confirmation and fresh review are required; records are retained in history, and repeat/stale requests do not duplicate a reset. |
| FR-16 | Staff shall view permitted summaries and searchable records. | Totals and history are computed from the authorized scope; a homeroom treasurer cannot obtain other classes’ records. |
| FR-17 | The system shall send registration verification through an email integration. | The application calls its mail service, handles failure and requires a valid code before verification; real-provider receipt is an operational acceptance item. |
| FR-18 | Eligible students shall opt into device notifications, and admin/super admin may schedule generic notices. | Permission is user-initiated; the scheduler rechecks eligible subscriptions; unauthorized send/cancel actions are denied. |

An unpaid item can remain in the current ledger under the carry-unpaid option, or be included in the archived batch under archive-all. Resetting does not erase rows or automatically change their payment status. Manual ledger status is not an online payment receipt. Full subscription billing and commercial payment integration are proposed future work, not requirements marked as implemented.

## 3.6 Non-functional requirements

| ID / quality | Requirement and verification approach |
| --- | --- |
| NFR-01 Security | Use server authorization, student ownership checks, CSRF validation, throttling and restricted uploads. Verify denial cases through feature tests. |
| NFR-02 Privacy | Separate editorial and private records; avoid private offline caches and notification content. Confirm payload fields and storage paths. |
| NFR-03 Usability | Provide labeled inputs, keyboard-operable controls, visible focus and reduced-motion support. A formal accessibility audit remains outstanding. |
| NFR-04 Responsiveness | Support 320px, 390px and desktop layouts without horizontal overflow. Current checks include these widths; tablet boundaries should be included in institutional acceptance. |
| NFR-05 Performance | Proposed pilot target: 95% of ordinary page requests complete within two seconds under 20 concurrent test users on an agreed host. No load benchmark is claimed. |
| NFR-06 Integrity | Use unique keys, foreign keys, transactions and audited state transitions. Verify duplicate and stale-operation handling. |
| NFR-07 Maintainability | Keep thin controllers, typed DTOs, domain services, migrations and repeatable initialization that preserves owner edits. |
| NFR-08 Operations | Use HTTPS in production and persistent media/database storage. Proposed daily backups and periodic restore drills require an approved operating plan and evidence. |

### Password-storage interpretation

The guide uses the term password encryption. The implementation protects passwords using a one-way framework hash rather than reversible encryption. This interpretation follows password-storage guidance and avoids keeping recoverable passwords [6]. Framework authentication and session-management guidance inform session renewal and protected account access [3, 8]. A published security claim must be limited to the controls actually configured and verified.

## 3.7 Representative use case specifications

### UC-01: Register, verify and obtain approval

Actors: prospective student, mail provider and reviewing admin/super admin. Preconditions: the applicant has a permitted school email and can provide required identity details. Trigger: submission of the registration form.

- The application validates the submitted fields and creates an encrypted, session-bound draft.
- The mail integration sends a verification code; the application reports a delivery failure without claiming success.
- The applicant submits the code. A valid, unexpired challenge creates an email-verified pending account.
- An authorized reviewer checks the details and approves or rejects the application. The student may sign in only after approval.

Alternatives: a non-school address, expired/wrong code, exceeded limit, duplicate identifier or stale review is rejected. Postcondition: the account is pending, approved or rejected according to the completed step; email verification alone does not grant access.

### UC-02: Close a semester and retain student history

Actor: active CMS admin. Preconditions: current fine records exist and the administrator has opened a fresh reset review. Trigger: a manual close/reset request identifying the academic year, semester, reason and unpaid-handling option.

- The application calculates the proposed batch and binds a time-limited review to the administrator.
- The administrator confirms the operation and supplies the current password.
- The service verifies the unchanged ledger, creates one reset batch and links the selected existing fines to it in a transaction.
- Authorized history views show the preserved records; each student sees only their own items.

Alternatives: expired review, changed ledger, reused period, unauthorized actor or an empty eligible batch causes validation failure. Postcondition: original amounts and statuses remain intact, and an audit event records the completed reset.

## 4. System design: context diagram

![Figure 1. System context and external information flows. The central process is the application; private stores are internal and appear in later diagrams.](figures/context.png)

Figure 1. System context and external information flows. The central process is the application; private stores are internal and appear in later diagrams.

Visitors request published information. Students submit registration/profile requests and receive only permitted personal services. Staff provide authorized publishing, approval or ledger commands. SMTP and browser push providers are external dependencies. Browser permission and provider acceptance are separate from proof that a user read a notification.

No payment gateway is shown as a current external system because none is implemented. Financial information in this design refers to an internal fines ledger; the proposed subscription business model does not add a payment integration to the existing software.

## 4.1 Use case diagram

![Figure 2. Principal application use cases. Lines show actor participation; the permission matrix in Section 3.1 supplies finer-grained restrictions and scope.](figures/use-cases.png)

Figure 2. Principal application use cases. Lines show actor participation; the permission matrix in Section 3.1 supplies finer-grained restrictions and scope.

Anonymous visitors are not an additional authenticated role. A homeroom treasurer’s participation in fines management is limited to the assigned year and exact section. Only the CMS admin participates in semester closing; the super admin uses a separate Laravel workspace.

## 4.2 Architecture diagram

![Figure 3. Application architecture and the boundary between editorial content, private records and external services.](figures/architecture.png)

Figure 3. Application architecture and the boundary between editorial content, private records and external services.

Laravel receives requests through authentication, role and validation layers. Domain services own registration, approvals, fines and audits. Public controllers consume application-owned reader contracts and typed DTOs. The Statamic adapter supplies public content without exposing native CMS objects to React. Administrative CMS utilities call private application services rather than storing student records as entries.

The current stack uses Laravel 13, PHP 8.3 or later, React, TypeScript, Inertia.js 2 and Statamic 6 Core. The checked Docker runtime is PHP 8.4.27. Statamic’s documented Laravel integration supports the selected Laravel generation and requires retaining compatible Inertia versions [5]. SQLite is the portable local database; MySQL is the documented native/hosting target.

## 4.3 Entity-relationship diagram: core services

![Figure 4. Core relational entities. PK identifies a primary key and FK a foreign key. Endpoint labels express cardinality; nullable references permit optional participation.](figures/erd-core.png)

Figure 4. Core relational entities. PK identifies a primary key and FK a foreign key. Endpoint labels express cardinality; nullable references permit optional participation.

users.role is the current role attribute; a separate hypothetical roles table is not added to the design. students.user_id is unique, so a user has at most one student profile. Current fines have a null fine_reset_id; an archived fine references one reset batch. Academic-program labels are normalized separately from the public CMS program catalog.

## 4.4 Entity-relationship diagram: notifications

![Figure 5. Notification delivery relationships. Each notice can have many delivery rows, with one unique row per notice/subscription pair.](figures/erd-push.png)

Figure 5. Notification delivery relationships. Each notice can have many delivery rows, with one unique row per notice/subscription pair.

| Storage group | Responsibility |
| --- | --- |
| Relational application records | Identity, registrations, students, fines, reset batches, sessions, audits and notification transport state. |
| Statamic editorial files | Public collection entries, website globals and approved media references. |
| Public media disk | Approved website images; Docker uses a persistent storage volume. |
| Private configuration/storage | Application secrets, delivery keys and confidential operational files. No values are reproduced in this paper. |

Academic terms, subjects, offerings, enrollments, grades and grade revisions remain as retained relational structures. They are excluded from the active-service ER figure because the grade interface and authoring features are not in the current user-facing scope. The legacy editorial_records table is a migration/rollback source, not the current editorial system of record.

## 4.5 Database schema: identity and registration

The following is an implementation-aligned logical schema dictionary of active application tables. Framework/CMS support columns and ordinary timestamps are omitted where they do not explain a relationship; migrations remain the executable physical specification [2].

| Table / fields | Type, constraint and purpose |
| --- | --- |
| users.id; email | BIGINT PK; VARCHAR email UNIQUE. Internal account key and normalized login identifier. |
| users.name; first_name; last_name; middle_name | VARCHAR identity fields. Optional component fields support profile display. |
| users.password; role; active | VARCHAR hash; role enum with the five approved roles; BOOLEAN active. |
| users.approval_status; reviewed_by; reviewed_at | VARCHAR state; nullable FK users.id; nullable timestamp. Approval review metadata. |
| users.fines_year_level; fines_section | Nullable small integer and VARCHAR assignment for homeroom scope. |
| students.id; user_id; student_number | BIGINT PK; UNIQUE FK users.id; UNIQUE VARCHAR student number. |
| students.program_id; year_level; section | Nullable FK academic_programs.id; nullable small integer; nullable section label. |
| academic_programs.id; name | BIGINT PK; UNIQUE VARCHAR name. Relational academic catalog. |
| student_registrations.id; email_hash | UUID PK; indexed CHAR(64) email hash for challenge/rate-limit lookup. |
| student_registrations.payload; otp_hash; attempts | Nullable encrypted text draft; nullable hashed code; small attempt counter. |
| student_registrations.otp_expires_at; verified_at; user_id | Nullable timestamps and nullable FK users.id. Challenge lifecycle and resulting account reference. |

The unique generated CMS-admin slot permits one admin identity under the current Core arrangement. It is a technical quota, not a second role system. OTPs, passwords and real account values are intentionally absent from the schema examples.

## 4.6 Database schema: fines and semester history

| Table / fields | Type, constraint and purpose |
| --- | --- |
| fines.id; student_id | BIGINT PK; required FK students.id. The owning student is explicit. |
| fines.violation; amount; issued_on | VARCHAR(160); DECIMAL(10,2); DATE. Description, amount and original issue date. |
| fines.status; settled_on | Enum unpaid/paid/waived; nullable DATE. A recorded status is not proof of electronic payment. |
| fines.reference; notes; source | Nullable VARCHAR(64), nullable TEXT and source enum. Manual entry is the implemented input workflow. |
| fines.updated_by; fine_reset_id | Required FK users.id; nullable FK fine_resets.id. Responsible updater and optional history batch. |
| fine_resets.id; request_key | BIGINT PK; UUID UNIQUE. Identifies an idempotent reset request. |
| fine_resets.academic_year; semester; semester_key | VARCHAR(9), VARCHAR(60), VARCHAR(60); unique year/semester-key pair. |
| fine_resets.unpaid_handling; reason; created_by | Handling option, required reason and required FK users.id. Records administrator intent. |
| fine_resets.fines_count; amount_total; unpaid_total | Unsigned count and DECIMAL(16,2) totals for the closed batch. |
| fine_resets.closed_at | Timestamp of the recorded semester-close operation. |

### Integrity and reporting

Foreign keys prevent orphaned students, fines and reset references. Composite indexes support student/current-history/date queries. The reset service locks and fingerprints the reviewed ledger, rejects stale requests and commits the batch and record links within a transaction. Amounts use fixed-point decimal storage. Reports are derived views, not invented report tables.

Student views join fines through the session user’s student record. Society-treasurer views cover the society ledger; homeroom views apply the current year/section assignment. These restrictions must apply to totals and mutations as well as record listings.

## 4.7 Database schema: notification and audit operations

| Table / fields | Type, constraint and purpose |
| --- | --- |
| push_subscriptions.id; user_id | BIGINT PK; FK users.id with cascade on account deletion. |
| push_subscriptions.endpoint_hash; subscription | UNIQUE CHAR(64); encrypted TEXT subscription payload. |
| push_notices.id; created_by | BIGINT PK; nullable FK users.id. The issuing staff account. |
| push_notices.kind; destination; scheduled_at | VARCHAR category and allowed destination; indexed scheduled timestamp. |
| push_notices.expanded_at; cancelled_at | Nullable timestamps describing recipient preparation or cancellation. |
| push_deliveries.id; push_notice_id; push_subscription_id | BIGINT PK; FKs to notices and subscriptions, with a UNIQUE notice/subscription pair. |
| push_deliveries.status; attempts; available_at | VARCHAR state, small retry counter and indexed next-attempt timestamp. |
| audit_logs.id; actor_id; action | BIGINT PK; nullable FK users.id; VARCHAR event name. |
| audit_logs.subject_type; subject_id; metadata; created_at | Subject descriptor, optional numeric identifier, nullable JSON and timestamp. Metadata avoids secret values. |
| sessions.id; user_id; payload; last_activity | String PK; nullable FK users.id; encrypted session payload by configuration; indexed activity counter. |

The model exceeds the guide’s five-table minimum without misrepresenting public CMS entries as SQL tables. Password-reset tokens and other framework tables may exist as infrastructure; their presence alone does not establish an enabled recovery feature. Similarly, notification delivery state records attempts and provider outcomes, not proof of human receipt.

## 4.8 CMS integration and storage design

| CMS area | Editable information | Private-data boundary |
| --- | --- | --- |
| About & pages / programs / faculty | Page copy, program/service information, staff profiles and approved cover images. | Public editorial profiles do not create student login accounts. |
| Announcements / news / events / gallery | Text, audience where allowed, release/expiry, event details and photos. | Only permitted audience and publication states reach each reader. |
| Research & Extension | Activity type, title, report, cover/additional photos and optional date/venue. | No inferred participant identity or private academic data. |
| Website settings / ITS officers | Branding, navigation, contact and the ordered public officer roster. | Globals own public information; academic tables stay relational. |
| CMS student utilities | Approval, directory and permitted fine/report actions through Laravel services. | The CMS menu is an entry point, not a public record store. |

### Initialization and change management

The setup command copies missing supplied media and initializes missing content without replacing ordinary owner edits. The Research & Extension sample uses a one-time marker so a deliberately deleted sample or edited link is not restored on every restart. Setup refreshes stale content indexes on first installation and merges into the saved settings file. Tests cover settings edited after caching.

Docker separates media/database volumes from mounted editorial files. Media installation should run as the web user so image metadata remains writable. A deployment must preserve both editorial files and uploaded media. Replacing the current CMS would require an editorial migration and adapter replacement, not simply uninstalling a package.

## 4.9 Wireframe: public home page

![Figure 6. Low-fidelity desktop and mobile home-page wireframes. These are design schematics, not screenshots or measured user-study results.](figures/wireframe-home.png)

Figure 6. Low-fidelity desktop and mobile home-page wireframes. These are design schematics, not screenshots or measured user-study results.

The public interface presents college identity, navigation, an overview, calls to view programs/About, public updates and a portal entry point. The mobile drawer exposes the same destinations when a horizontal navigation bar would not fit. The student portrait is retained on larger screens and hidden on phones, matching the owner’s latest presentation requirement.

Text, navigation, supplied assets and public content remain CMS-authored. Interface controls retain application-owned labels. The campus background is an approved institutional asset; the wireframe’s boxes indicate placement only.

## 4.10 Wireframe: registration and verification

![Figure 7. Registration/OTP flow and separate pending-approval outcome. All example fields are placeholders.](figures/wireframe-registration.png)

Figure 7. Registration/OTP flow and separate pending-approval outcome. All example fields are placeholders.

The registration screen collects the student number, names, school email, year, section and confirmed password. Verification is a distinct step after successful submission. A verified student receives a pending-approval state rather than an authenticated session. The interface provides password visibility controls and clear server-validation feedback.

A failure to deliver the code must leave the account unverified and provide a retry path consistent with cooldown and attempt limits. The reviewer acts through an authorized administrative workspace. The business proposal does not bypass the institutional eligibility review.

## 4.11 Wireframe: native CMS editor

![Figure 8. CMS activity editor with editorial fields and publication controls. This schematic represents the configured native CMS workflow.](figures/wireframe-cms.png)

Figure 8. CMS activity editor with editorial fields and publication controls. This schematic represents the configured native CMS workflow.

The CMS sidebar exposes supported editorial collections and authorized student tools. Research & Extension editing uses a title, optional activity type, cover image, summary, plain-text report, optional date/venue and additional photos. Publication controls distinguish a saved draft from content eligible for public display.

Private student data remains behind Laravel authorization even when a utility link appears in the CMS. Only the single admin role can enter this panel. Super administrators use their separate workspace; the service model must not assume unlimited Core CMS operators.

## 4.12 Wireframe: student fines and history

![Figure 9. Student fines/history interface. Placeholder records illustrate structure and do not disclose real student accounts or financial information.](figures/wireframe-student.png)

Figure 9. Student fines/history interface. Placeholder records illustrate structure and do not disclose real student accounts or financial information.

The student workspace provides a greeting, navigation and a clear view of current fine records. The history view identifies closed academic-year/semester batches while preserving original amounts and statuses. Search narrows only the authenticated student’s own permitted records.

A student cannot pay through this interface or change a fine’s status. Staff actions take place in their authorized workspaces. Student profile editing permits only approved fields, and password changes use the existing account-security flow. No grades link or grade-authoring form is included in this wireframe.

## 4.13 Wireframe: Research & Extension

![Figure 10. Public activity listing and report detail. The Project KUL-AI title is supplied demonstration content; its unknown date and venue are not fabricated.](figures/wireframe-research.png)

Figure 10. Public activity listing and report detail. The Project KUL-AI title is supplied demonstration content; its unknown date and venue are not fabricated.

A public listing presents the activity photo, category, title, summary and a link to the complete report. Search and pagination use the existing content-reader contract. A detail page displays the approved report and selected media. Additional activities use the same CMS fields; the page does not require a new code deployment for routine publishing.

The separate ITS officers page uses its own CMS-authored roster and leadership tree. Both public modules illustrate dynamic editorial content, while their data models remain independent from student identities and fine records.

## 5. Implementation and system integration

### 5.1 Implementation approach

The repository records iterative changes to roles, editorial boundaries, public layouts and student services. This paper was prepared through code/document review and requirements traceability. It does not invent interview findings, sprint durations or development-effort measurements. The current application combines a shared authentication core with distinct public/student, CMS and staff presentations.

### 5.2 Primary integration: SMTP email

The registration service calls Laravel’s mail layer with a session-bound verification code. SMTP configuration and sender credentials belong to private environment settings. The application distinguishes delivery failure from successful verification; receiving a code does not bypass approval. Laravel documents SMTP and other supported mail transports [4]. Existing mocked/test transport checks validate software behavior, while a controlled real-provider inbox test is a separate deployment criterion.

### 5.3 Additional integration: Web Push and PWA

Eligible users can request browser notification permission and register a device subscription. A scheduled dispatch uses Web Push/VAPID through the server library, retries temporary failures within configured limits and removes expired endpoints. Notifications use generic text and open protected destinations. Actual display depends on browser, operating-system, network and provider conditions.

The installable application uses a manifest, icons and a root-scoped service worker. The worker supplies a generic offline fallback and does not cache private portal responses or support offline writes. Browser installation capabilities vary; HTTPS is required outside permitted local development contexts [7].

## 5.4 Verification evidence

Evidence below is taken from dated project records and focused verification performed during the documented development work [2]. Counts describe the named scope at that time; they must not be added together as a single current full-suite result. Automated functional checks do not establish institutional acceptance or real-world user satisfaction.

| Evidence / date | Recorded result | Interpretation |
| --- | --- | --- |
| ITS officers backend, 12 Nov 2026 | 19 tests; 812 assertions. | Covered public fields, CMS editing, role denial, supplied-roster import and initialization preservation. |
| Research/Extension dedicated backend, 12 Nov 2026 | 5 tests; 158 assertions in the final dedicated run. | Covered sample visibility, native CRUD, authorization, validation and saved-settings preservation. |
| Research/Extension browser checks, 12 Nov 2026 | 3 passed: desktop, 390px and 320px. | Covered navigation, supplied image, detail view, search, admin create/delete and overflow. |
| Homepage portrait refinement, 12 Nov 2026 | 3 focused browser checks passed. | Confirmed desktop visibility, mobile hiding, retained actions and no empty portrait area. |
| Build and formatting, 12 Nov 2026 | TypeScript/Vite, scoped formatting and diff checks passed. | Establishes a checked build for the recorded working copy, not operational certification. |

The development snapshot contains local editorial and feature changes beyond the last pushed branch revision. This paper therefore describes the reviewed working copy, not a promise that every illustrated feature is present on a remote or live deployment. Earlier documentation contains historical modules and test counts; current routes and later owner decisions take precedence.

## 5.5 Acceptance and operational validation plan

| Area | Acceptance activity | Current evidence / remaining work |
| --- | --- | --- |
| Editorial workflow | An authorized operator publishes an activity, checks the public view, then archives it. | Automated native CMS checks exist; institutional operator acceptance remains to be signed off. |
| Registration | Use a consenting test address; confirm receipt, code rejection/expiry and approval before login. | Software controls are documented. Real SMTP delivery must be verified in the selected environment. |
| Ownership and roles | Attempt cross-student and cross-class access and prohibited staff routes. | Feature checks cover denial cases; repeat against the accepted deployment configuration. |
| Notifications | Opt in on a consenting device, dispatch a generic notice and inspect the protected destination. | Transport/error tests exist; provider acceptance alone is not proof of device display. |
| Performance / recovery | Run the proposed concurrent-load scenario and restore a backup into an isolated environment. | Targets and procedures require measured evidence; no benchmark or restore success is asserted here. |
| Business readiness | Validate authorized customer need, service scope, pricing and operating costs. | Revenue figures are illustrative; no paying customer or profitability claim is made. |

Production acceptance should also confirm TLS/cookie settings, rotated non-demo credentials, private secrets, persistent media ownership, scheduler operation, approved retention and applicable licensing. The application is not described as secure merely because a test suite passed. Operational sign-off and institutional responsibility remain essential.

## 6. Conclusions and recommendations

MinSU CCS demonstrates a CMS-integrated departmental web application with more than three major functional modules, a relational database design, authenticated workspaces and external integration points. Its central architectural decision is to retain public content in Statamic while keeping student identities, approvals, fines and audit records under Laravel services. This separation supports content maintainability and restricts sensitive operations to their permitted roles.

The supplied course guide is addressed through a business proposal, explicit functional/non-functional requirements, use cases, context and architecture diagrams, ER diagrams, a schema dictionary and interface wireframes. The proposed subscription model provides a possible revenue strategy, but it is not a billing feature or evidence of an operating business. The system’s institutional-service interpretation and commercial scope should be confirmed with the instructor before final submission.

### Recommendations

- Complete the title-page details and review the requirements-coverage matrix with the instructor.
- Obtain an institutional pilot decision and validate the editorial and student-service workflows with authorized operators.
- Verify real email delivery, consenting-device notifications, recovery procedures and the agreed performance target.
- Establish retention, support, backup, licensing and credential-management arrangements before operational use.
- Test the proposed customer need and pricing assumptions before building subscription billing or expanding to multiple institutions.
- Keep the current role and data boundaries when extending the application; do not treat retained academic schema as an available grades module.

The immediate contribution is a documented and tested software foundation. Further deployment and business claims should be supported by additional evidence rather than inferred from the prototype.

## References

[1] Course handout. (n.d.). Final project requirements: Web-based business application with CMS integration. Web Systems and Technologies 2 / System Integration and Architecture 1. Seven-page PDF supplied by the project owner: docs/FINAL PROJECT REQUIREMENTS.pdf.

[2] Bacay, J., Escarez, J. J. M., & Ramirez, J. C. (2026). MinSU CCS: College website and student portal [Source code and technical documentation]. Local repository snapshot, 12 November 2026. Source basis: README.md, routes/ccs.php, database/migrations, docs/DECISIONS.md, docs/WEBSITE_CONTENT.md and implementation services. Remote baseline: https://github.com/itsmeharuki/minsuccs/tree/jeremie ; local changes are identified in Appendix B.

[3] Laravel. (n.d.). Authentication (Laravel 13.x). Retrieved 12 November 2026, from https://laravel.com/docs/13.x/authentication

[4] Laravel. (n.d.). Mail (Laravel 13.x). Retrieved 12 November 2026, from https://laravel.com/docs/13.x/mail

[5] Statamic. (n.d.). How to install into an existing Laravel application (Statamic 6 documentation). Retrieved 12 November 2026, from https://statamic.dev/getting-started/installing/laravel

[6] OWASP Foundation. (n.d.). Password storage cheat sheet. Retrieved 12 November 2026, from https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html

[7] MDN contributors. (n.d.). Making PWAs installable. Retrieved 12 November 2026, from https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable

[8] OWASP Foundation. (n.d.). Session management cheat sheet. Retrieved 12 November 2026, from https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html

## Appendix A. Guide-to-paper coverage

| Guide item | Paper location | Status / qualification |
| --- | --- | --- |
| A. Problem, target users and value proposition | Sections 1–2.3 | Specified for a departmental information/service platform. |
| A. Revenue model | Section 2.4 | Proposed subscription/setup model; no billing or sales claim. |
| B. Home, registration, login and profile | FR-01, FR-07–12; Figures 6–7 | Implemented; provider and institutional acceptance remain separate. |
| B. At least three major modules | Sections 2.2 and 3.3–3.5 | Publishing; identity/profile; fines/history; optional notifications. |
| C. CMS integration | FR-03–06; Section 4.8; Figure 8 | Native Statamic; only one CMS admin under the current arrangement. |
| C. Products/services, user data, reports | Section 2.6; FR-09/13/16; Section 4.8 | Institutional-service information and Laravel-backed utilities. Confirm business interpretation with instructor. |
| D. Integration component | FR-17–18; Section 5.2–5.3 | SMTP verification plus optional Web Push; real delivery needs operational verification. |
| E. Five tables, relational design and ERD | Figures 4–5; Sections 4.5–4.7 | Eleven active relational tables are described; retained/infrastructure tables are distinguished. |
| F. Authentication, authorization, password protection, validation, sessions | Section 3; Sections 5.1–5.5 | Implemented controls; password protection uses hashing, not recoverable encryption. |
| G. At least two roles | Section 3.1; Figure 2 | Five authenticated roles plus anonymous visitors. |
| SRS: introduction, objectives, scope, FR/NFR | Chapters 1 and 3 | Included with acceptance conditions and stated limitations. |
| Use case, context, architecture, ERD, schema, wireframes | Chapter 4, Figures 1–10 | Included; figures are explanatory designs rather than user-study outputs. |

## Appendix B. Submission and evidence checklist

### Title-page confirmation

The author names and class sections are taken from README.md and require team confirmation. The instructor’s name and submission date are marked on the title page because they were not present in the supplied guide. No adviser signature, approval sheet or certificate is fabricated.

### Evidence sources to retain with the paper

- The original seven-page course guide, unchanged in docs/FINAL PROJECT REQUIREMENTS.pdf.
- routes/ccs.php and the current role/approval/fines services for active behavior; composer.json and package.json for stack dependencies.
- Database migration files for physical columns, constraints and retained tables; CMS collection blueprints/globals for editorial ownership.
- docs/DECISIONS.md, docs/MODULE_TEST_REPORT.md, docs/REGISTRATION.md and docs/PWA_NOTIFICATIONS.md for dated evidence and operational qualifications.
- The editable manuscript source, diagram files and generated DOCX/PDF in docs/paper. No credentials, tokens or real student records belong in the submission.

### Before final submission

- Confirm the title, authors, instructor, submission date and any additional institutional formatting rules.
- Confirm instructor acceptance of the institutional-service business model and the proposed revenue strategy.
- Review the working-copy snapshot against the version that will be demonstrated. The recorded remote baseline is 3e87ccc, with later local Research & Extension, About and mobile-hero changes.
- Update any testing, real-provider or pilot claims only after the corresponding activity is actually completed and recorded.
- Check diagram readability and refresh the Word table of contents if edits change pagination. The supplied PDF has fixed pagination.
