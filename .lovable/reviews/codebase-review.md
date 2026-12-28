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
- Regression suite: 288 tests passed in 46 files.
- Changed shared-helper/HR lint: no actionable findings with the existing formatting and legacy explicit-any noise separated out.
- Desktop 1280×1800 and phone 390×844: homepage Insights, Insights format controls, calculator input and sign-in rendered without page errors in the exercised paths.
- Authorized staff: shared Posts pagination, mandatory attendance-fetch guard, existing-record HR exception and new-entry approval controls passed.
- Independent code review found one HR compatibility defect; the correction and isolated database checks address it. No second independent review was run.

## Remaining limitations

- The full lint run is not clean. Its initial baseline includes 21,327 formatting findings, 473 explicit-any findings and 35 hook-dependency warnings. These are not all security defects. No project-wide formatter or mechanical effect-dependency rewrite was applied: either could obscure meaningful changes or alter working behavior. Other obsolete-screen candidates and broader typed-module refactors remain review recommendations, not completed cleanup.
- Updated sanitize-html to 2.18.2, zod to 4.6.6, i18next to 26.3.4 and compatible nested domutils/semver copies. The dependency recheck still reports domutils 3.2.2 under React Email: those upstream parser ranges do not accept the fixed major version. No forced override or unused dependency was added. Email rendering tests pass, but that does not remove the dependency advisories.
- Basic security checks returned no issues. The completed deep scan reports 17 active Security issues, including two critical findings concerning restricted agreements and expense-claim self-approval. These new findings were not fixed or ignored under the earlier selected-findings-only scope. The selected attendance-pay finding is no longer active.
- The deep scan began before this cleanup was saved; it is not certification of the final published revision. A post-publication scan must examine the saved final revision.
- Current tests do not establish that all third-party integrations, all staff roles or every business flow work. There is no claim of hacker-proof or copy-proof public content.