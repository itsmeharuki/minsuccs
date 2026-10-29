# Implementation plan

## Delivered milestone

Root Laravel 13/Inertia 2/React TypeScript application; yellow/orange/green responsive public site; supplied campus background in the public asset directory; all public information/list/detail routes; editorial CRUD (create/read/update/archive), release scheduling/expiry/audience; login/logout/password change; admin overview/student directory/audits; student overview/profile/announcements/events and own released-grade reader; relational academic schema; CMS boundary; authorization/privacy/browser checks.

Student registration with email OTP, pending student approvals and separate admin/super-admin levels is implemented under ADR 016. Live OTP delivery requires owner-supplied SMTP/provider configuration.

## Next milestones

1. Confirm campus/name, logo authorization, program list, college copy, contact details, deployment plan, identity provisioning and recovery requirements. Replace marked empty states only with approved material.
2. Academic administration: student roster management, approved subjects/offerings/enrollments, grade-scale configuration, validation, transactional draft entry, CSV/XLSX preview/commit with duplicate/conflict/idempotency protection, explicit scoped publish and reasoned revisions. Test all ownership and publication invariants. Requires institution-approved rules before real records.
3. Public image uploads, faculty portraits, covers, gallery albums, metadata and CMS-authored website/dean settings are implemented under ADR 029. Obtain approved images/copy and verify public content before production. Private academic attachments remain outside this public media library.
4. Auth recovery and live email-delivery acceptance, institutional privacy copy, accessibility audit, hosting hardening, backup/restore and UAT.
5. Statamic admin migration approved and integrated locally (ADR 015). Before production: confirm licensing/domain, persistent content storage, backup/restore and UAT. No academic migration into CMS.

The complete master specification is a roadmap; this milestone does not claim full production acceptance or complete academic administration.
