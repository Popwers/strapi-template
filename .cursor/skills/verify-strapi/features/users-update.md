# Users update

Users update lets a signed-in end user change their own account with `PUT /api/users/<numeric id>` and blocks everyone else, including anonymous callers.

## Sub-features

- `update-owner` lets the owner change `username`.
- `update-strip` drops `blocked`, `role`, `provider`, `confirmed`, `passwordChangedAt`, and `resetPasswordRequestedAt` from the body so the owner cannot set them.
- `update-other` returns 403 when a different authenticated user targets that id.
- `update-anonymous` returns 403 when no bearer token is sent.
- `update-admin-role` lets a user whose role type is `admin` update any user by numeric id. The same keys are still stripped.

## How to get to it (user POV)

- Sign in with `POST /api/auth/local` (`identifier` + `password`), then `PUT /api/users/<id>` with JSON.
- A consuming account page that updates the signed-in user by numeric id.

## Driving it with verify-strapi

Preconditions:

- Strapi is healthy at `http://127.0.0.1:<port>` from this run's `launch`.
- Two disposable users exist (see [Users register](./users-register.md)). Use numeric `user.id` from the register JSON, not `documentId`.
- An administrator has enabled `user.update` on the Authenticated role the same way [Users avatar](./users-avatar.md) enables `user.updateAvatar`: `PUT /users-permissions/roles/<authenticated-id>` with the full `permissions` object and `user.update.enabled` true. On a fresh database the PUT is 403 until that grant.

- **Before grant.** Run `verify-strapi http PUT /api/users/<owner-id> --header "Authorization: Bearer <owner-jwt>" --json '{"username":"renamed_live","blocked":true,"passwordChangedAt":"2999-01-01T00:00:00.000Z","resetPasswordRequestedAt":"2999-01-01T00:00:00.000Z"}'`. Status is `403`.
- **Grant.** Enable `user.update` without clearing other actions. PUT status is `200` and the body is `{"ok":true}`. That body is also what a wiping PUT returns. Re-read the role and require `user.update.enabled` and `user.me.enabled`, or rely on the owner PUT below returning `200` instead of `403`.
- **Owner update.** Repeat the owner PUT. Status is `200`. `username` is `renamed_live`. `blocked` is still `false`. The owner JWT still works afterwards, which shows the far-future `passwordChangedAt` was dropped.
- **Read back.** Run `verify-strapi http GET /api/users/me --header "Authorization: Bearer <owner-jwt>"`. Status is `200`, `username` is `renamed_live`, `blocked` is `false`, and the body has neither `passwordChangedAt` nor `resetPasswordRequestedAt`.
- **Other user.** Run `verify-strapi http PUT /api/users/<owner-id> --header "Authorization: Bearer <other-jwt>" --json '{"username":"hijacked"}'`. Status is `403`. The owner's `GET /api/users/me` username is unchanged.
- **Anonymous.** Run `verify-strapi http PUT /api/users/<owner-id> --json '{"username":"anonymous"}'`. Status is `403`.
- **Admin-type role.** As the admin, create the role: `verify-strapi http POST /users-permissions/roles --header "Authorization: Bearer <admin token>" --json '{"name":"Admin","description":"verify","permissions":<the Authenticated role permissions>}'`. Its `type` is `admin`. Read `GET /users-permissions/advanced`, `PUT` it back with `default_role` set to `admin`, register `roleadmin@example.com`, then `PUT` the original settings back and require `default_role` `authenticated`. Run `verify-strapi http PUT /api/users/<owner-id> --header "Authorization: Bearer <roleadmin-jwt>" --json '{"username":"set_by_admin_role","blocked":true}'`. Status is `200`, `username` is `set_by_admin_role` and `blocked` is still `false`.
- **Proof.** Save the before-grant 403, the owner 200, `/api/users/me`, the other-user 403, the anonymous 403, and `manifest.json` under `proof/users-update/`. Redact JWTs.

## Gotchas

- The route is `PUT /api/users/:id`. `PUT /api/users/me` is not the update path (it is 403).
- `isOwnerOrAdmin` compares `authUser.id` to `Number.parseInt(id, 10)`. A `documentId` in the path does not match and is 403.
- Stripped keys are `provider`, `confirmed`, `blocked`, `role`, `passwordChangedAt`, and `resetPasswordRequestedAt` (`strapi-server.ts`). A 200 that echoes `blocked: true`, or an owner JWT that turns 401 after the PUT, means the strip did not run.
- `password` is not stripped. A PUT that sets it signs the owner out: every earlier JWT gets 401 and no new token comes back. Keep `password` out of this recipe; it belongs to [Users password](./users-password.md).
- The role PUT must include the existing `permissions` map at the top level of the body. Sending only the new action, or wrapping the body as `{ "data": ... }` or `{ "role": ... }`, omits that map. The response is still `{"ok":true}`, and grants such as `user.me` are gone.
- `verified-unreachable` applies only when the admin grant cannot be performed.
- The admin Content Manager cannot move a user to another role. It drops `role` from the edit, answers `200`, and the user keeps the Authenticated role (`GET /content-manager/relations/plugin::users-permissions.user/<documentId>/role`). A user gets the `admin` type only by registering while `default_role` is `admin`. Restore `default_role` right after, or every later register lands in that role.
