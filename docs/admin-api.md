# Dashboard integration contract

All `/admin/*` endpoints require a signed-in, verified administrator. They use the web middleware group, session authentication and CSRF protection. Send `Accept: application/json`; for mutations use the same-origin CSRF token or Laravel/Inertia's normal XSRF flow. Do not navigate an Inertia `Link` to an admin JSON endpoint.

## Existing endpoints

| Module | Base endpoint |
| --- | --- |
| Owner profile & social links | `GET/PUT /admin/profile` |
| Technologies | `/admin/technologies` |
| Projects & case studies | `/admin/projects` |
| Certifications | `/admin/certifications` |
| Education | `/admin/educations` |
| Semester results | `/admin/semester-results` |
| Academic knowledge areas | `/admin/academic-knowledge-areas` |

Resource endpoints support list, create, show, update and delete; projects, certifications and education also have `trash` and `/{id}/restore` endpoints. Existing form requests in `app/Http/Requests/Admin` define their exact payloads. New media fields are optional: `avatar`, `about_image`, project `image`, project `screenshots` (array of `{image,caption}`), certification `image`, `issuer_logo`, and education `logo`. Supply a published media URL (`/media/{uuid}`) or null. The dashboard should show current values and submit changes only when the user edits a media field. `screenshots` replaces the gallery if supplied; omitted leaves it unchanged.

## Remaining editable content

Base: `/admin/content/{kind}` where `kind` is one of:

`experience`, `achievements`, `services`, `process`, `faqs`, `resume`, `blog`, `settings`, `about`, `philosophy`, `competencies`, `learning`, `opportunities`.

| Method | Path suffix | Result |
| --- | --- | --- |
| GET | none | `records` paginated list |
| GET | `/{id}` | `record` |
| POST | none | Create record, 201 |
| PUT | `/{id}` | Update record |
| DELETE | `/{id}` | Soft delete |
| PATCH | `/{id}/restore` | Restore inactive |

List parameters: `search`, `is_active=0/1`, `trash=0/1`, `page`. Create/update envelope:

```json
{
  "data": {
    "question": "How can I discuss a project?",
    "answer": "Use the contact form."
  },
  "is_active": true,
  "sort_order": 10
}
```

The `data` structure depends on `kind`; use the existing field names shown in `database/data/remaining-content.json`, remove top-level `id` and `isPlaceholder` (except keep `isPlaceholder` for blog), and submit the required fields. Related-project fields accept existing project slugs; the backend validates and persists foreign-key relationships. Public serialization excludes related projects that are unpublished or soft deleted. Resume/settings/about are singleton records; update their existing IDs rather than creating duplicates. Validation errors use Laravel's normal 422 JSON format. Exact validation rules are in `app/Services/PortfolioContentSchema.php`.

Blog: publishing requires `status=published`, `isPlaceholder=false`, `publishedAt` as `YYYY-MM-DD`, real article content and active visibility. Future-dated articles remain private until their publication date. Drafts/archived entries are not included in public props; unknown/private blog slugs return 404. The eight imported article drafts must be reviewed by the owner before publication.

Settings data:

```json
{
  "siteName": "Burhan.dev",
  "availability": "unavailable",
  "contactEnabled": true,
  "resumeUrl": "/documents/Burhan_Ahmad_CV.pdf"
}
```

Availability values: `available`, `busy`, `unavailable`. Resume URL can be null, the bundled protected CV URL, or a published PDF `/media/{uuid}`. Site name controls navbar/footer branding; the framework application title remains configurable by `.env`.

## Inquiries

- Public `POST /contact/inquiries` accepts `ContactFormData` from `resources/js/types/portfolio.ts`. Requires consent, valid fields and an enabled form; project inquiries require an active service slug or `other`. It is rate-limited to five requests per minute per visitor key. Response 201 only when the message is stored.
- Admin `GET /admin/inquiries?status=new&search=...` lists records; `GET /admin/inquiries/{id}` views one; `PATCH /admin/inquiries/{id}` updates `{ "status": "read" }` (`new`, `read`, `replied`, `archived`); `DELETE` permanently deletes a record. Treat contact data as private; marking replied is a status, not an automatic email.

## Media

- `POST /admin/media`: multipart form `file`, optional `is_public` boolean (default false).
- `GET /admin/media` or `GET /admin/media/{uuid}`: metadata, public URL, no server storage path.
- `PATCH /admin/media/{uuid}`: `{ "is_public": true }` or false.
- `DELETE /admin/media/{uuid}`: only after unpublishing. Existing content references resolve safely to null or 404 rather than serving private bytes.
- `/media/{uuid}` serves public files and permits private preview only to verified admins. Uploaded PDFs are attachments, not inline content. Do not expose `storage/app/private` via symlink or web server aliases.

## Dashboard metrics

`GET /admin/statistics` returns `statistics` with project totals/publication counts, technology, certification, education, experience, achievement, service, blog, inquiry/unread and media counts. Public homepage statistics continue to use public Inertia data only.
