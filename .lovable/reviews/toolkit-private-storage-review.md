# Private Toolkit storage: unapplied setup

The current Lovable Cloud instance serves Preview and production. Do not run the prepared SQL, create a bucket, grant a test role or insert the first toolkit here while production changes are prohibited.

On an isolated backend, create `toolkit-private` using the Storage API with `public: false`, a 5 MB limit and MIME types PDF, XLS, XLSX, PNG, JPEG and WebP. Apply `toolkit-private-storage.sql` using the migration tool, then verify its policies and private bucket setting. No anonymous storage policy is needed. Published files are streamed by the app only after resolving published/current membership; authorized administrators can request historical or draft versions with a verified bearer session.

New uploaded covers use a private path marker in the existing cover field (no new columns). Public Toolkit reads convert that marker into the current-published delivery endpoint. Admin previews fetch originals and covers with a bearer session into local blob URLs, revoked when the preview closes or the version changes. No public storage URL or signed storage link is returned. Legacy records and the shared public `cms-media` bucket remain untouched.

## First real draft: manual steps after isolated setup

1. Sign in to Preview at `/login` using an existing authorized administrator account; open `/admin/marketing/resources/toolkits`.
2. Search for `family-financial-emergency-kit` and the title. Edit an existing match rather than create a duplicate.
3. Use an existing equivalent category, or add Family Finance if none exists.
4. Create Family Financial Emergency Kit, slug `family-financial-emergency-kit`, audience Indian households and caregivers, version 1.1, status Draft. Keep Featured off.
5. Description: “If you were unavailable tomorrow, would your family know whom to call and what to pay next? Use this six-page fillable checklist to organise contacts, payments, insurance and document references. Download the blank PDF, save your answers privately and share only a fresh blank copy.”
6. Upload the original blank PDF unchanged. Do not fill any controls or upload personal data. Save toolkit, then open the row's Preview action. Select v1.1; Open private PDF or file and Download original.
7. Check downloaded SHA256 `665cd01b11ed35ab59b6d493bc0454dc35d5de136023042f700e740d94e66f43`, six pages and 219 blank AcroForm controls. Check all six links remain present. Anonymous detail/file requests must return 404; admin-file requests without valid admin authentication must be denied. Anonymous raw private storage requests must fail.
8. Do not publish or deploy. Leave the draft unpublished and confirm `published_at` is empty.

Production release and creation of the real draft remain blocked pending isolated storage and an authorized session. No application records were created for this request.
