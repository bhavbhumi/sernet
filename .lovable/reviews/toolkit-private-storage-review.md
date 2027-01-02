# Private Toolkit storage: applied with owner approval

The owner explicitly authorised applying the prepared setup to the current shared Lovable Cloud backend and creating one unpublished draft on 2 January 2027. The isolated-backend prerequisite was lifted only for this setup and draft. Nothing was deployed or published.

## Actual saved records

- Toolkit: `5da88b6d-1b71-42f9-856a-7d69128db949`
- Slug: `family-financial-emergency-kit`
- Title: Family Financial Emergency Kit
- Status: `draft`; `published_at`: null; Featured: false; cover: none
- Category: Family Finance, `b7f8c66b-e92d-4916-bdab-20f20900ee03`
- Current version: `f915efb2-97ea-47da-9141-cae90ae13262`, version 1.1
- Audience: Indian households, caregivers and trusted family members
- Description: If you were unavailable tomorrow, would your family know whom to call and what to pay next? Use this six-page fillable checklist to organise contacts, payments, insurance and document references. Download the blank PDF, save your answers privately and share only a fresh blank copy.
- Private object: `toolkit-private` / `toolkits/family-financial-emergency-kit/versions/1.1/SERNET_Family_Financial_Emergency_Kit_v1_1.pdf`

## Setup and verification

The duplicate/title and category queries returned no matches before creation. Storage API created toolkit-private with public=false, a 5 MB limit and PDF/XLS/XLSX/PNG/JPEG/WebP allowlist. The prepared SQL was applied byte-for-byte through the migration tool. Database inspection confirmed four authenticated-admin storage policies, no anonymous storage policy, and both private-original/private-cover guards. Existing public buckets, their policies, legacy Toolkit records, CRM and roles were not changed.

Before inserting Toolkit records, the original was verified and stored without transformation. Authorized storage retrieval returned the exact original 203,310 bytes. SHA256:

`665cd01b11ed35ab59b6d493bc0454dc35d5de136023042f700e740d94e66f43`

The original has six pages, an AcroForm with 219 fields/controls, all blank, and six links. Exact byte equality preserves these without rewriting the PDF.

Actual anonymous raw public/authenticated storage reads failed (400), anonymous object listing returned no objects, and anonymous Data API queries returned no draft or version rows. Actual Preview public file, cover and historical-version requests returned 404; an anonymous administrator-file request returned 401. Browser checks confirmed the actual draft detail returns 404/Toolkit not found and the library does not list it.

Using the existing internal administrator credential accepted by the shared authorization check, actual Preview inline delivery and original download returned 200, PDF content type, private/no-store headers, correct inline/attachment disposition and the exact original hash. No signed links or public object URLs were produced. No credentials were printed or saved to the project.

Seventeen existing Toolkit regression tests passed, including current-published-only delivery, historical selection denial, administrator preview, private cover routing and legacy preservation. Latest platform build entry: build OK.

## Not tested / manual review

The owner's self sign-in could not be restored because no app account matches their requesting email. No test user or role was created. Internal-administrator delivery is verified; a human administrator's bearer-authenticated dialog flow and authenticated storage RLS are not claimed as exercised.

Sign in at `/login` using an existing authorised administrator account, open `/admin/marketing/resources/toolkits`, locate Family Financial Emergency Kit, select its row Preview action, choose v1.1, then use Open private PDF or file and Download original. Keep Draft; do not Publish. The downloaded original should match the hash above.

Live current-published delivery was not tested because there are no published Toolkit records and publication is prohibited; existing tests cover that rule without publishing content. No draft cover was generated or uploaded. The anonymous browser check emitted a hydration attribute warning; it did not prevent either exclusion check and no unrelated UI change was made.
