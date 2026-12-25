# Link Vault functionality

Link Vault keeps a personal collection of URLs. A saved link has a destination, a title and a category. It can also carry a summary, cover, source address and a YouTube identifier. The source records where you discovered a link. For example, you can save a GitHub repository and keep the blog post that recommended it as the source.

## 1. Open the app

1. The home route calls `getVaultAccount` to look up the current Supabase user. The lookup is shared within the server request.
2. A visitor at `/` gets `LandingPage`. Its search, filters and sample save action operate on examples held in component state. They do not create records in a personal vault.
3. A signed-in visitor at `/` or `/links` gets `VaultDashboardPage`. Visiting `/profile` opens `ProfilePage`. The protected pages redirect visitors without a session to `/login`.

[Account lookup](<../src/app/(vault)/account.ts>) | [Home route](<../src/app/(vault)/page.tsx>) | [LandingPage](../src/features/landing/components/LandingPage.tsx)

## 2. Create an account or sign in

1. The landing page opens `AuthModal` with the requested mode. The dedicated `/login` and `/signup` routes also use `AuthForm`.
2. `useAuthForm` sends the email and password to Supabase. Registration also sends the full name as user metadata. A successful registration switches the form to its confirmation message.
3. Password sign-in goes to `/links` and refreshes the route. If the provider returns an error, the form displays it so the user can retry.
4. For Google or GitHub, the hook starts the provider sign-in. The browser returns to `/auth/callback`, where the server exchanges the authorization code for a session and redirects the browser.

[AuthModal](../src/features/auth/components/AuthModal.tsx) | [AuthForm](../src/features/auth/components/AuthForm.tsx) | [useAuthForm](../src/features/auth/hooks/useAuthForm.ts) | [Callback](../src/app/auth/callback/route.ts)

## 3. Load the signed-in vault

1. `VaultLayout` asks `vaultDbService.fetchLinks` for the rows accessible to the current session. Supabase row-level policies determine which records the user can read and change.
2. The database orders records by position, using newest creation time first for ties. `VaultProvider` initializes the collection and makes it available through `useVault`.
3. The provider restores the saved grid or list preference from `vault-view`. A saved preview URL takes precedence. A local fallback is accepted only when its saved URL matches the link.
4. `Sidebar`, `Header` and `VaultLinkForm` belong to the shared layout. Switching between Links and Profile keeps the collection and navigation state mounted. Changing the route clears open details, delete confirmation, the link form and the mobile category picker.
5. `VaultLoading` provides route loading feedback. `VaultGrid` uses `BreadcrumbSkeleton` and `LinkSkeletons` during view initialization. Loading saved links does not call the enrichment API for each record.

[VaultLayout](<../src/app/(vault)/layout.tsx>) | [VaultProvider](../src/features/vault/context/VaultContext.tsx) | [Database service](../src/features/vault/services/vault.db.service.ts)

## 4. Find links and switch categories

1. `useVaultNavigation` normalizes whitespace in category names, removes duplicates and derives categories from the current collection. The reserved value `All` selects the full vault.
2. `Sidebar` counts links per category. Its category search filters the available names. Selecting a category clears link search, updates the category query parameter and closes the mobile picker. Choosing a category from Profile opens Links.
3. `Header` updates the link search query. `VaultProvider` applies the active category and searches the title, summary, destination and source without case sensitivity. The search works on the links already loaded.
4. Ctrl/Cmd + K focuses link search. From Profile it opens `/links?search=1`. Ctrl/Cmd + N starts a new link. The shortcuts defer to an open dialog.
5. The breadcrumb returns to All links. When a filter has no matches, `VaultGrid` presents an empty result and the user can change search or category.

[Sidebar](../src/shared/components/layout/Sidebar.tsx) | [Header](../src/shared/components/layout/Header.tsx) | [useVaultNavigation](../src/features/vault/hooks/useVaultNavigation.ts)

## 5. Start a link and get its preview

1. Add link or the mobile Save action calls `openCreateForm`. The provider resets the draft and supplies the active category when a specific category is selected.
2. Enter a web address in `VaultLinkForm`. `useVaultForm` waits 550 milliseconds after the URL changes before requesting metadata. It avoids repeating the last lookup and skips an unchanged original URL during editing.
3. The hook sends the URL and existing categories to `POST /api/enrich`. Changing the URL or closing the form cancels the pending lookup. The client stops waiting after 16 seconds.
4. The route delegates to `enrichUrl`. GitHub repository URLs can use public repository metadata. YouTube and supported social sites have dedicated handlers. The generic path inspects page metadata and image candidates. The service can also request a summary and category suggestions.
5. The form prefers the returned summary, then falls back to the description. It matches suggested categories against existing names. Manual changes to title, summary, image or category take precedence over late results.
6. The draft preview uses `VaultLinkCover` and `SiteIcon`. Refresh preview retries the lookup. A blocked site or missing cover still allows manual entry.

For example, paste `https://github.com/microsoft/markitdown`. On a successful repository lookup, the project name becomes the title and the repository description becomes the summary. The user can replace the suggested category or enter the URL of the article where they found the repository.

[VaultLinkForm](../src/features/vault/components/VaultLinkForm.tsx) | [useVaultForm](../src/features/vault/hooks/useVaultForm.ts) | [API route](../src/app/api/enrich/route.ts) | [Enrichment service](../src/features/vault/services/enrichment/index.ts)

## 6. Choose a category and save

1. `CategoryPicker` lets the user find an existing name or enter a new one. A new category becomes part of navigation when a link using it is saved.
2. `useVaultActions.handleSubmit` requires a title, URL and category. It checks web addresses, rejects the reserved category and prevents duplicate submissions while a save is pending.
3. The action uses the destination as the source when no source is supplied. It assigns a new record the initial status `Backlog` and a position before the current first link.
4. `vaultDbService.createLink` inserts the record into `vault_links`. On success the provider adds the returned row to the collection, closes the form and resets the draft. Counts and search results derive from that collection.
5. A save error leaves the draft available for correction or retry. A link saved outside the current filter may be visible only after switching categories or clearing the search.

[CategoryPicker](../src/features/vault/components/CategoryPicker.tsx) | [useVaultActions](../src/features/vault/hooks/useVaultActions.ts)

## 7. Browse, open and copy links

1. `Header` switches the view. `VaultGrid` uses the same filtered collection for `VaultCard` and `SortableVaultRow`. The view preference persists in the browser.
2. Selecting a card or row opens `VaultDetailsModal`. The card also supports Enter and Space. Separate actions open the destination, copy the address or open `LinkMenu`.
3. Details distinguishes the destination from the source. Open link uses the complete destination, including query parameters. Copy URL uses the clipboard and offers a selectable address if copying fails.
4. `VaultLinkCover` uses saved cover data or supported media previews. When an image fails, `SemanticCover` provides a fallback. `SiteIdentity` and `SiteIcon` identify the domain across the vault and profile.

[VaultGrid](../src/features/vault/components/VaultGrid.tsx) | [VaultCard](../src/features/vault/components/VaultCard.tsx) | [VaultListView](../src/features/vault/components/VaultListView.tsx) | [VaultDetailsModal](../src/features/vault/components/VaultDetailsModal.tsx) | [VaultLinkCover](../src/features/vault/components/VaultLinkCover.tsx)

## 8. Edit, reorder or delete

1. **Edit.** Open Edit in details or `LinkMenu`. `openEditForm` copies saved fields into the draft. Change the values and submit. The database service updates the existing ID and the provider replaces the matching link. Changing category also changes the derived counts.
2. **Reorder.** In list view, drag a row by its handle. `VaultGrid` passes the moved and destination IDs to `handleReorder`. The action calculates a position from neighboring records, updates the collection immediately and saves the moved record's position. A failed write rolls back the order.
3. **Delete.** Select Delete and confirm in `VaultDeleteDialog`. Cancel leaves the link in place. Confirmation removes it from the current collection and requests deletion by ID. If the request fails, the action restores the previous collection. Removing the last link in a category removes that category from the derived list.

[LinkMenu](../src/features/vault/components/LinkMenu.tsx) | [VaultDeleteDialog](../src/features/vault/components/VaultDeleteDialog.tsx) | [Vault actions](../src/features/vault/hooks/useVaultActions.ts)

## 9. Manage a profile

1. The account action opens `/profile`. `ProfilePage` uses the current vault collection for saved-link totals, category links and the most frequently saved domains. Selecting a category returns to its filtered vault.
2. `useProfileForm` loads the signed-in user's metadata and linked identities. `PersonaForm` edits name, username, headline and location. Saving calls Supabase Auth's user update and displays the result.
3. Preferences includes `ThemeToggle`, `LinkedIdentities` and `PreviewRepair`. The connected provider list comes from the user's identities.

[ProfilePage](../src/features/profile/pages/ProfilePage.tsx) | [useProfileForm](../src/features/profile/hooks/useProfileForm.ts) | [PersonaForm](../src/features/profile/components/PersonaForm.tsx) | [LinkedIdentities](../src/features/profile/components/LinkedIdentities.tsx)

## 10. Restore missing covers

1. Choose Restore missing covers in Profile preferences. `PreviewRepair` calls `missingCovers` to find the signed-in user's records with a null or empty cover URL.
2. It submits up to three IDs per request. The `repair` server action checks the session, reloads the user's rows and calls `restore` to look up images.
3. The update checks the ID, original destination and empty cover value again. This protects a cover added or a URL edited while the lookup was running.
4. The result distinguishes restored covers, blocked requests, missing images, fetch or save failures, existing covers and changed or inaccessible records. Successful repairs trigger a route refresh. A later run checks only covers still missing.

[PreviewRepair](../src/features/profile/components/PreviewRepair.tsx) | [Repair actions](../src/features/vault/services/repair.ts) | [Cover lookup and writes](../src/features/vault/services/backfill.ts)

## 11. Manage API preferences

1. `APIConfiguration` loads provider ID, model ID, active state and timestamps through `aiConfigService`. If the table is unavailable, the user can inspect providers and models while saving is disabled.
2. Select a provider and model, enter a key and save. The service stores the configuration in `user_ai_configs`. A saved configuration can be activated or removed. The list query omits the key value.
3. The current enrichment service reads its Gemini credential from the environment. Selecting a saved model in Profile does not change the provider used by `/api/enrich`.

[APIConfiguration](../src/features/profile/components/APIConfiguration.tsx) | [Configuration service](../src/features/profile/services/ai-config.service.ts) | [Summary service](../src/features/vault/services/enrichment/ai.service.ts)

## 12. Sign out

1. Open Profile and choose Sign out. `SignOut` calls `handleLogout` through the shared provider.
2. The action signs out through Supabase, routes to `/login` and refreshes the route. A later visit to a protected page requires a valid session.

## Storage and configuration

| Location          | Purpose                                                                                                 |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| Supabase Auth     | Account, session, identity providers and user metadata                                                  |
| `vault_links`     | User-owned links, positions, URLs, categories, summaries, preview URLs and YouTube IDs                  |
| `user_ai_configs` | Optional provider configuration, model, key and active state                                            |
| Browser storage   | View preference and a compatibility cache for covers, keyed by link and checked against the current URL |

The database must provide the columns used by the [link service](../src/features/vault/services/vault.db.service.ts) and enforce ownership with row-level security. The account settings service expects `id`, `user_id`, `provider_id`, `model_id`, `api_key`, `is_active` and `created_at` in `user_ai_configs`. Its activation queries rely on the database restricting updates to the current user's rows.

The repository excludes local Supabase migrations and the operator's preview script. The in-app cover repair uses the committed server actions. The optional `npm run previews` command requires a local copy of `scripts/backfill-previews.mjs`.
