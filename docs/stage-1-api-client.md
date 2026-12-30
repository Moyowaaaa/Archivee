# Stage 1 API client plan

The web app uses `app/lib/api.ts` as the only low-level HTTP boundary. Stores call typed domain methods and components do not construct URLs directly.

Implemented boundaries:

- `auth`: register, login, refresh, logout, current user
- `saved-items`: list, search, stats, create, detail, update, extract, content, asset, trash, restore, purge, empty trash, visit, preview, export
- `collections`: list, detail, create, update, delete, add item, remove item
- `tags`: list, create, update, delete
- `users`: update profile, change password

The library store owns pagination and maps API DTOs into the existing presentation model. This keeps the visual component contract stable while the backend remains authoritative.

Deferred boundaries:

- sharing and invitations
- import
- magic-link sign-in

