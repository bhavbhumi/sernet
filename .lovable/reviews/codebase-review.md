# Codebase review — 28 December 2026

## Coverage

The structural review inventoried the whole source tree and inspected public pages, administration, employee/client/partner screens, shared helpers, server dispatch and migration history. The initial full lint run checked 586 files. This was not a line-by-line security certification or an exhaustive end-to-end test of every operational module.

## Completed safe cleanup

- Removed three unreferenced implementations: the old Awareness editor and two superseded calculator panels. Existing public and administrative routes still use their established replacements.
- Replaced three duplicated administrative pagination implementations with one shared component, preserving row ranges, labels, filtering and navigation.
- Shared clipboard-table serialization while preserving the different HTML/tab detection rules and pipe escaping.
- Made backend-handler registry completeness a compile-time requirement without changing authorization or lazy loading.
- Added comments explaining server-owned attendance timestamps, approval evidence, pagination ownership and table-normalization boundaries.
- Corrected a duplicate catch clause in the existing economic-actuals function; deployment succeeded and anonymous invocation returned 401. An authorized full synchronization was not run.
- Excluded generated/platform-owned files and the dev-server cache from lint. Existing lint rules remain enabled.

## Attendance correction

Unfinished check-ins earn no pay until checkout or an explicitly recorded HR exception. The database rejects employee-forged approvals and records approval actor/time; a reason is required. Payroll and attendance reports share the same completed-or-approved calculation. Payroll requires an attendance fetch before processing; matching attendance/leave reads are paginated and errors are not converted into absent days. HR leave/field statuses remain intact.

Isolated database trigger checks passed, including employee approval rejection, unpaid unfinished status, reason requirements, recorded actor/time and HR leave/field preservation. Temporary browser-test employees and attendance records were deleted after checking the real HR approval screen. No payroll run was created or changed.

## Verification

- Latest platform typecheck: build OK.
- Regression suite: 305 tests passed in 51 files.
- Whole-project lint: 636 targets, zero errors and zero warnings, with the existing rules retained. Owned source formatting, generated-row types, hook dependencies and mixed-rendering export boundaries are corrected.
- Desktop 1280×1800 and phone 390×844: homepage Insights, Insights format controls, calculator input and sign-in rendered without page errors in the exercised paths.
- Authorized staff: shared Posts pagination, mandatory attendance-fetch guard, existing-record HR exception and new-entry approval controls passed.
- Independent security/cleanup review found one migration portability defect: a verification relied on an existing published article. That verification is commented out under the migration-repair procedure; its replacement uses a disposable article and rolls every fixture back. The replacement applied successfully.

## Remaining warning corrections

- All fifteen approved warnings were corrected and marked fixed, not ignored.
- Public job applications, tickets, surveys, calculator activity/enquiries, reviews, leads and event registrations receive server-recorded dates; public registration cannot certify attendance.
- Active parent checks govern survey questions, responses and likes, and poll choices, votes and likes. Only explicitly public, published help articles are exposed.
- Unlike requires an ownership secret; the legacy fingerprint-only removal is revoked. Real anonymous checks confirmed a different visitor cannot remove an owned like.
- Employees read only their own pay and minimal period labels, not company totals; the real employee portal and payslip screen passed with a temporary test account.
- Support storage is private, verified in live bucket settings. A stable download endpoint rechecks the stored document's publication before creating a short-lived signed link. Actual PDF bytes downloaded; draft, archived, direct-public and anonymous-signing paths were rejected.
- Visitors can read cached published summaries, but staff authority is required before a paid generation request. Focused tests verify cache access, anonymous rejection and hidden-article rejection without calling an AI service.
- Shared CSV encoding neutralises formula prefixes. An actual staff attendance export downloaded with a formula-like fixture name safely escaped.
- Salary screens now filter current structures by the real effective-end field. Statutory taxes are summed from all recorded payroll entries; failed reads display a retryable error rather than zero dues. Settled payroll was not altered.
- Rendering/shared logic are separated behind stable imports, and only verified unused imports are removed. Public desktop/phone flows, HR approvals, payroll gating and Posts pagination still passed. All temporary check records and files were removed.

## Remaining limitations

- Lint is now clean; this is not proof that every module is optimally designed or every business flow is correct. The independent reviewer sampled the largest changed screens rather than reading every UI line.
- Updated sanitize-html to 2.18.2, zod to 4.6.6, i18next to 26.3.4 and compatible nested domutils/semver copies. The dependency recheck still reports domutils 3.2.2 under React Email: those upstream parser ranges do not accept the fixed major version. No forced override or unused dependency was added. Email rendering tests pass, but that does not remove the dependency advisories.
- Basic security checks returned no issues, and the two approved critical findings plus the fifteen approved warnings are marked fixed. A new deep scan is still required against the saved published revision; the earlier scan is not final-revision certification.
- The deep scan began before this cleanup was saved; it is not certification of the final published revision. A post-publication scan must examine the saved final revision.
- Current tests do not establish that all third-party integrations, all staff roles or every business flow work. There is no claim of hacker-proof or copy-proof public content.