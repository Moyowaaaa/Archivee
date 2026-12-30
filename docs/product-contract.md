# Archive product contract

## Decisions for Stage 0

- **Authentication:** email/password now. The API already supports registration, login, refresh, logout, `/auth/me`, and password changes. Magic links are deferred until an email provider and token lifecycle are designed.
- **Collections:** many-to-many. A saved item may belong to zero or more collections.
- **Content types:** API values are authoritative: `ARTICLE`, `WEBSITE`, `VIDEO`, `SOCIAL_POST`, `IMAGE`, `DOCUMENT`, `CODE`, `DISCUSSION`, and `OTHER`. The web UI maps these into its current presentation labels.
- **Archive meaning:** Saving a URL stores user metadata, then extraction fetches safe page metadata and sanitized readable content when the source allows it. `extractionStatus` describes that lifecycle. Search covers title, description, archived reader text, site name, and URL.
- **Library management:** Collections and tags can be created, renamed, and deleted. A saved item can belong to zero or more collections and tags after it is saved. Deleting a collection or tag keeps the saved items.
- **Account:** The signed-in user can update first and last name, choose a default collection for new saves, and change password. A password change revokes every session. Inbox is the default when no collection is chosen.
- **Trash:** deleting a saved item sets `deletedAt` and moves it to trash. Restore clears `deletedAt`. Purge permanently removes a trashed item and its archived files. Empty trash purges everything in it, and items are purged automatically after 30 days.
- **Preview:** `POST /saved-items/preview` reads a URL's title and site before it is saved, and stores nothing. A failed preview never blocks saving.
- **Export:** `GET /saved-items/export` downloads JSON (`version: 1`) with collections, tags, and every item outside the trash, including reader text. Import is deferred.
- **Read state:** an item counts as read once its reader page or original link is opened.
- **Sharing:** out of scope for Stage 0/1. The current “shared” UI is treated as a future concept and must not imply working permissions.
- **Storage:** PostgreSQL stores metadata; object storage will store snapshots and binary assets when archiving is implemented. The provider is intentionally undecided until the deployment target is selected.
- **Deployment topology:** Nuxt web app and Nest API are separate services. Local development uses the web app at `http://localhost:3000` and the API at `http://localhost:8000/api/v1`. The web app receives `NUXT_PUBLIC_API_BASE`; the API receives `FRONTEND_URL` for CORS.

## API response conventions

Successful responses use the DTOs exposed by Swagger. Paginated saved-item responses are:

```json
{ "data": [], "nextCursor": "...", "hasMore": true }
```

Errors are normalized by the API exception filter and may include `statusCode`, `message`, `error`, and an optional `existingItem` for duplicate saves. The web client preserves the response body in `ApiError`.

## Session strategy

The web app stores the short-lived access token and rotating refresh token in Nuxt cookies for the first integration stage. The request client retries one failed request after refreshing once. A later hardening stage should move the refresh token to an HTTP-only cookie if the deployment topology supports it.

## Shared enum mapping

| API | Web presentation |
|---|---|
| ARTICLE, WEBSITE | article |
| VIDEO | video |
| SOCIAL_POST, DISCUSSION | thread |
| IMAGE | image |
| DOCUMENT | pdf |
| CODE, OTHER | article |

