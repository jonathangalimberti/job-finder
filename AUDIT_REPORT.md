# JobFinder — Technical Audit Report

Audit date: 2026-12-30. The initial working tree was clean on `main` (`main...origin/main`). The audit inspected all tracked application files, package scripts, lockfile, README and deployment workflow. No browser automation or test framework is configured.

## 1. Executive Summary

JobFinder is a compact, frontend-only portfolio demonstration with a clear set of screens and a successful lint and production build. The implemented workflows are intentionally local: accounts are identified by email without passwords, and profile, saved jobs, applications and session data live in `localStorage`. The README documents these constraints.

It is not a production job platform and should not be presented as one. The main completion gaps are absent automated tests, no actual authentication or backend, no listing sort control despite the feature request, and UI state that was not verified in a real browser at the target viewport sizes. Core persistence code handles malformed JSON and storage exceptions, but its cross-tab model has a stale-write window.

**Readiness:** suitable for a portfolio as an explicitly labeled local prototype after the limitations are visible in the published project. It is not functionally complete as a real authentication, job-feed or application-submission product. No Critical or High severity exploitable issue was confirmed from the inspected frontend code.

## 2. Project Architecture

The structure is conventional for a small React application: route-level screens under `src/pages`, shared layout and job/application components under `src/components`, contexts/providers under `src/context`, and local listing data accessed through `src/services/jobService.js`. `App.jsx` applies public and protected route guards; `main.jsx` composes the router and three providers.

Responsibilities are generally understandable and the individual pages remain reasonably scoped. `authService.js` currently combines account validation, session operations and all user data persistence, while `AuthProvider` also exposes saved/application mutations; this is workable at current scale but is the main service boundary to revisit if persistence gains a backend. The three providers depend on `AuthProvider`, consistent with their nesting. No unreachable route or clearly unused source module was identified. Some duplication remains in salary formatting (`JobCard.jsx` and `JobDetails.jsx`) and status label maps (`Dashboard.jsx` and `Applications.jsx`); these are small and not urgent.

## 3. Automated Validation

| Command | Result | Evidence |
|---|---|---|
| `git status --short` (before audit) | Clean | No output; branch header showed `main...origin/main`. |
| `npm run lint` | Passed | ESLint completed with exit 0 and no reported warnings. |
| `npm test` | Not available | npm reports missing `test` script. `package.json` has no test script and no test files/configuration were found. |
| `npm run build` | Passed | Vite 8.4.5 transformed 66 modules and built successfully. CSS 23.32 kB (3.67 kB gzip); JS 288.76 kB (88.90 kB gzip); HTML 0.42 kB (0.29 kB gzip). |
| `npm audit --offline` | Reported 0 vulnerabilities | Offline audit completed successfully against locally available package metadata; this does not establish that a current online advisory database was queried. |
| `npm ls --depth=0` | Passed | Installed direct dependencies match the declared top-level package set; no extra direct package surfaced. |

No automated interaction tests or coverage data are available. The build generated `dist/`, which is ignored by Git; the final status check below confirms the only visible addition is this report.

## 4. Functional Audit

| Feature | Implementation status | Validation performed | Findings |
|---|---|---|---|
| Registration | Partially implemented | Inspected `Register.jsx`, `AuthProvider.jsx`, `authService.js` | Creates a local account keyed by normalized email and starts a session. No password, email verification or server account exists. Duplicate email is checked. Runtime browser flow not executed. |
| Login / invalid credentials | Partially implemented | Inspected login and service | Email-only lookup; malformed and unknown emails are rejected. There is no credential secret, so this is not password authentication. |
| Logout / session persistence | Implemented locally; browser flow unverified | Inspected auth service/provider | Session email is stored in localStorage and removed on logout. `getCurrentUser` restores it at provider initialization. No expiry. |
| Protected/public routes | Implemented in source; navigation unverified | Inspected `App.jsx`, guards | Main app routes require local session; login/register redirect authenticated users. Unknown URLs render NotFound for either state. |
| Profile update | Implemented locally; browser flow unverified | Inspected `Profile.jsx`, service | Names are trimmed and required; email is read-only. Update persists the full user map. |
| Cross-tab session synchronization | Partially implemented | Inspected `AuthProvider.jsx` storage listener | Other tabs react to changes to session/users keys. No browser cross-tab test was run. Concurrent read-modify-write operations can overwrite newer user data (see DF-04). |
| Job listing/search/filter | Implemented for local fixture data; browser flow unverified | Inspected `Jobs.jsx`, `jobs.js` | Search covers title/company/location; work mode, experience and salary filters work by direct predicates. Empty result and clear controls exist. Five local records only. |
| Sorting | Not implemented | Inspected listing UI and package/source tree | Listings have no sort selector or ordering control. Dashboard and application history independently sort their own summaries. |
| Job details / invalid ID | Implemented in source; browser flow unverified | Inspected `JobDetails.jsx` and `jobService.js` | Lookup returns null for an unknown ID and the detail page displays an in-app “Job not found” state. |
| Saved jobs / duplicates / reload | Implemented locally; browser flow unverified | Inspected card, provider, auth service | Toggle removes an existing ID or appends it, preventing a duplicate through normal single-context interaction. User record persistence supports reload. No runtime reload test was performed. |
| Application submission / duplicate prevention | Partially implemented | Inspected form and applications provider | Requires name, email, letter and a selected file name with a PDF/DOC/DOCX extension; rejects existing application for the job. Stores only the resume filename, not file bytes or an employer submission. |
| Application validation / status/history | Partially implemented | Inspected form, provider, applications screen | Browser required/email validation plus trim checks; allowed status values are validated and updates persist locally. Status is user-editable and not an employer state. No browser form test was run. |
| Unauthenticated data access | Implemented as a local route guard | Inspected protected routes | All main pages including listings and details are behind a client-side guard. The guard is navigation UX only and is not authorization against local data or browser developer tools. |

## 5. Data and Persistence

Storage keys are centralized in `src/services/authService.js`: `job-finder-users` stores a map keyed by normalized email, and `job-finder-session` stores the active email. Saved IDs and application records are nested in the user entry. JSON parse, read and write failures are caught; the service validates account shape and application fields when loading a current user. Invalid JSON in the users key is treated as an empty map, and a failed write returns an error rather than a success response.

The data model has no migration/version field, expiration or recovery/export path. `localStorage` is origin-scoped and editable by the user; clearing it removes accounts and session. Session and profile content are not secrets in the production-auth sense, but application email, cover letters and resume filenames are readable by scripts running on the same origin and by anyone with browser access. The file itself is not retained.

Cross-tab events refresh the auth provider, but `updateUserData` reads a users object, changes one user and writes the whole object. Two tabs can both read the same prior value and then overwrite each other, losing one update (saved IDs or application/status change). This is a potential race, not one reproduced in a browser during this audit.

## 6. Security Findings

| ID | Severity | Finding |
|---|---|---|
| SEC-01 | Medium | **Email-only local session is not authentication or authorization.** `authService.js:167-189` accepts a known email and writes it as the session token. Any user of the browser can edit localStorage or call client code; every protected-route decision is client-side (`ProtectedRoute.jsx:4-11`). Do not use this design for real accounts or private data. README already documents the limitation. |
| SEC-02 | Medium | **Personal application details are stored in readable localStorage.** `authService.js:92-98`, `ApplicationsProvider.jsx:30-39`, and `Applications.jsx:117-135` persist/display applicant email, cover letter and resume filename. Same-origin scripts and local browser users can read or alter these values. Appropriate only for disclosed demo data; real applications require server-side access controls and an explicit privacy model. |
| SEC-03 | Low | **Resume validation is extension-only.** `ApplicationForm.jsx:49-54` checks the selected filename suffix; the `accept` attribute is a picker hint, not content validation. This is only a prototype concern because no file upload/processing occurs, but it would be insufficient if upload were added. |
| SEC-04 | Informational | No `dangerouslySetInnerHTML` usage or embedded secret was found in source. User-supplied values are rendered as React text children, which are escaped. External listing links use `target="_blank"` with `rel="noreferrer"`. |
| SEC-05 | Informational | `npm audit --offline` reported no advisories from the available local data. Current online advisory status was not verified; do not interpret the offline result as a time-current security guarantee. |

## 7. Accessibility Findings

Positive source evidence: pages generally use a single page-level `h1`, forms have explicit labels, errors use `role="alert"`, profile and submission feedback use status semantics, save buttons expose `aria-pressed`, native links/buttons/selects are used, and global `:focus-visible` styling exists (`src/index.css:142-149`). No modal is implemented, so modal focus behavior is not applicable.

No automated accessibility scanner or screen-reader/keyboard session was available. Color contrast was not measured systematically. The global outline is defined, though `ApplicationForm.css:47-51` styles `:focus` directly as well; actual appearance was not browser-inspected. A job requirement list uses array index keys (`JobDetails.jsx:87-89`); this is a low-impact maintainability issue with static fixture strings, not a demonstrated accessibility defect. Automated/browser verification remains outstanding.

## 8. Responsive and UI Findings

CSS includes breakpoints at 1024, 900, 768, 640, 600, 560, 480 and 380 pixels, covering the requested widths in source: sidebar stacks above content at 768px (`MainLayout.css:15-23`), filters switch to two columns at 900px and one column at 560px (`Jobs.css:91-109`), dashboard cards collapse at 640px (`Dashboard.css:190-225`), and cards/forms reduce padding or stack at smaller widths.

Actual rendering at 320, 375, 768, 1024 and 1440px was **not verified** because no browser automation package/browser tool was configured or available in the project. Thus no claim is made about rendered overflow, focus appearance, touch targets or overlap. The 320px minimum width is explicitly set in `index.css:70-73`; the mobile sidebar keeps four links in one row and warrants a real 320px check.

## 9. Performance and Dependencies

The production bundle is small for this project: 288.76 kB JavaScript (88.90 kB gzip) and 23.32 kB CSS (3.67 kB gzip). The source has five local job entries and no large image assets or image optimization concern. Dependencies are limited to React, React DOM and React Router at runtime, with Vite/ESLint tooling. No obvious redundant direct dependency was identified from package metadata.

The app has no network data fetching or recurring effects. `useMemo`/`useCallback` usage appears limited to context values and provider callbacks, not a clear rendering bottleneck. Array sorting copies input arrays before sorting. No measured performance problem or memory leak was identified. A lint-clean build and static inspection cannot rule out browser runtime performance issues.

## 10. Routing and Deployment

Routes are declared in `src/App.jsx`. `BrowserRouter` uses `/job-finder` as basename in `src/main.jsx:12`, matching Vite's `base` in `vite.config.js:5`. The GitHub Actions workflow runs `npm ci`, lint and build, copies `dist/index.html` to `dist/404.html`, then uploads and deploys the Pages artifact (`.github/workflows/deploy.yml:17-59`). This fallback is intended to support direct SPA routes on Pages.

The workflow file is structurally consistent with the package scripts and base path. Remote workflow history/status and an actual deployed deep-link were not accessible or tested in this audit. Deployment was not triggered.

## 11. Obsolete or Unused Code

- No clearly orphaned source module, route component or asset was found from imports, router references and the complete `src` tree. Keep current modules unless future usage evidence changes.
- `src/components/applications/ApplicationForm.jsx:129-132` repeats the instruction “Complete the form below to submit your application” already present in the form header at lines 84-87. Remove or replace the repeated helper copy as a small content cleanup.
- Salary formatting is duplicated in `JobCard.jsx:5-16` and `JobDetails.jsx:7-18`; status label maps are duplicated in `Dashboard.jsx:7-12` and `Applications.jsx:8-13`. These are small duplication candidates; consolidation is optional unless their formatting/options begin to diverge.
- `src/pages/JobDetails/JobDetails.css:128-132` and `:134-147` contain adjacent `@media (max-width: 600px)` blocks. They are valid and not obsolete; combining is optional cleanup only.

## 12. Issues and Recommendations

### DF-01 — No automated test suite

- **Severity:** Medium
- **Affected files:** `package.json:6-14`; no test files/config found.
- **Description:** There is no `test` script or automated regression suite. Important storage validation, route guards, duplicate prevention and status updates currently have no repeatable behavior checks.
- **Reproduction:** Run `npm test`; npm exits with “Missing script: test”.
- **Expected:** Core service and user-flow behaviors can be checked on demand.
- **Actual:** Only lint and production build are scripted.
- **Recommendation:** Add focused tests for the service and critical flows before treating functionality as complete.

### DF-02 — Job listing sort control missing

- **Severity:** Low
- **Affected files:** `src/pages/Jobs/Jobs.jsx:9-39,48-105`; `README.md` feature list.
- **Description:** Search and filters are present, but the listing page has no sort state or control. Dashboard and application history sorting do not provide job listing sorting.
- **Reproduction:** Open Find jobs and inspect controls; no sort option is available.
- **Expected:** If sorting is part of the product scope, users can order the listing results.
- **Actual:** Results remain in fixture array order.
- **Recommendation:** Either add a defined sort interaction or remove sorting from the requested product scope/document it as absent.

### DF-03 — Client-only identity must remain explicitly a demo limitation

- **Severity:** Medium (product/security limitation)
- **Affected files:** `src/services/authService.js:167-189`; `src/components/auth/ProtectedRoute.jsx:4-11`; `README.md` Application limitations.
- **Description:** Login establishes a session from email alone. Anyone who knows an account email can open that local profile in the same browser, and protected routes can be bypassed by editing local state. This is not a defect relative to the documented frontend prototype, but it blocks production authentication claims.
- **Reproduction:** Register an email, log out, then sign in using only that email; no password or server verification is requested.
- **Expected:** Production private account data is gated by server-verified identity and authorization.
- **Actual:** Browser-local identity only.
- **Recommendation:** Keep the prototype limitation prominent for a demo; a real product requires server-backed authentication/authorization and storage.

### DF-04 — Cross-tab updates can overwrite each other

- **Severity:** Low (potential data loss)
- **Affected files:** `src/services/authService.js:231-283`; `src/context/AuthProvider.jsx:66-81`; `src/context/ApplicationsProvider.jsx:12-45`; `src/context/SavedJobsProvider.jsx:12-20`.
- **Description:** Each mutation reads and writes the full users map without a transaction or version check. Two tabs can read the same old user record and then persist conflicting updates; the last write can discard the earlier change. Storage-event refresh does not make the read-modify-write atomic.
- **Reproduction:** Not browser-reproduced. Potential sequence: open the same account in two tabs, change saved jobs/application data in both before either tab receives the storage refresh; then inspect final state.
- **Expected:** Both committed changes remain or the user receives a conflict.
- **Actual:** Last full-map write wins; one update can be lost.
- **Recommendation:** If multi-tab use matters, coordinate/version writes or move authoritative state to a transactional backend.

### DF-05 — No actual browser/viewport verification

- **Severity:** Low
- **Affected files:** responsive CSS including `src/components/layout/Sidebar/Sidebar.css:46-68`, `src/pages/Jobs/Jobs.css:91-109`, `src/pages/Dashboard/Dashboard.css:190-225`.
- **Description:** CSS breakpoints exist, but no browser tool was available to verify target viewport rendering or complete user flows.
- **Reproduction:** N/A; validation limitation.
- **Expected:** Layout and primary interactions are checked at 320, 375, 768, 1024 and 1440px.
- **Actual:** Static stylesheet inspection only.
- **Recommendation:** Run browser checks with an already available browser in the next review, especially mobile navigation width and direct route reloads.

### DF-06 — Resume file acceptance validates only its name

- **Severity:** Low (future upload risk)
- **Affected files:** `src/components/applications/ApplicationForm.jsx:44-60,133-140`.
- **Description:** The selected filename suffix is checked and saved; file content is never inspected or uploaded. The interface text currently discloses that only the filename is retained.
- **Reproduction:** Select a non-document file renamed with a `.pdf` suffix; the code's extension check accepts the name if the other fields are valid.
- **Expected:** For a real upload, file type and size are checked by a trusted upload service and the file is actually submitted.
- **Actual:** Local application record stores a filename only.
- **Recommendation:** Keep the current disclosure for the prototype; define secure upload behavior before representing this as an actual application submission.

## 13. Pending Work Roadmap

| Priority | Objective | Reason | Dependencies | Complexity |
|---|---|---|---|---|
| P0 | None identified for the documented local demo | No confirmed critical/high defect blocks this prototype’s stated scope. | — | — |
| P1 | Add real authentication and server-side authorization if product claims require accounts | Email-only local identity does not protect private data. | Backend identity, authorization and deployment | High |
| P1 | Add behavior tests for account/data services and core journeys | No regression coverage exists. | Select/install test tooling in a future implementation task | Medium |
| P1 | Decide whether job sorting is in scope; implement or document its absence | Listing sort is not present although the audit brief asks to verify sorting. | Product decision | Low–Medium |
| P2 | Define an authoritative persistence/concurrency approach if cross-tab or multi-device consistency matters | localStorage whole-map writes can lose concurrent updates and do not sync devices. | Backend or explicit single-tab policy | High |
| P2 | Perform browser/keyboard/screen-reader and target viewport validation | Static CSS cannot establish rendered usability or accessibility. | Browser/testing environment | Medium |
| P2 | Decide whether application submission is a local tracker or a real employer submission | Current status and application records are private local notes; resume is not uploaded. | Product scope, backend and privacy decisions | High |
| P3 | Remove repeated helper copy and consider consolidating small duplicated format/label helpers | Minor consistency/maintenance improvement only. | None | Low |

## 14. Final Assessment

- **Functionally complete?** Complete enough to demonstrate a local job-search organizer’s documented flows in source; not complete as a real account, live job-feed or employer application product. Browser behavior remains unverified.
- **Ready for portfolio publication?** Reasonably ready as a clearly labeled frontend prototype, with the README’s local-authentication and persistence limits retained and visible. Do not describe local email sign-in as secure authentication or local status as employer feedback.
- **Must be fixed before completion?** No P0 issue is established for the documented demo. For a credible quality bar, add automated coverage and decide listing sorting scope; for production, replace local authentication and persistence and implement real application handling.
- **Can remain documented limitations?** Static fixture listings, local-only saved jobs/applications/profile, filename-only resume behavior and manually editable statuses can remain for a prototype if described accurately.
- **Recommended next step:** Add a small automated test suite around `authService` and the saved/application rules, then run a browser smoke pass at the specified viewports and deep routes.

## 15. Audit Limitations

- No browser automation dependency/tool was configured or available; authentication, reload persistence, forms, cross-tab behavior, keyboard rendering and the five requested viewport sizes were not exercised in a browser.
- No test command, test suite or coverage report exists.
- `npm audit --offline` used only locally available audit metadata; current online advisories were not confirmed.
- GitHub Actions history and the live GitHub Pages deployment/deep links were not queried.
- The external Freehire listing’s current validity was not checked.
- Race condition DF-04 is a code-derived potential, not a reproduced runtime defect.

## Integrity Check (Original Audit)

Initial status was clean. The original audit's final `git status --short` showed only `?? AUDIT_REPORT.md`; the build output was ignored. No application source, test, dependency, configuration or Git history file was modified during that original read-only audit. Validation commands were read/build oriented; `npm run build` created the normal ignored `dist/` artifact.

---

# Follow-up Audit — Implementation Record (2026-12-30)

This section records the implementation completed after the original audit. Sections above remain unchanged as the historical snapshot from the read-only audit.

## Changes implemented

- Added a labelled job sort control with Most recent (default), Oldest, Title A–Z, and Highest salary options. Sorting operates on a copied filtered result; salary order uses `salary.max`, unsalaried listings sort last, and ties use published date/ID for deterministic order.
- Added Vitest with jsdom, React Testing Library and user-event, plus `npm test` and `npm run test:watch` scripts.
- Added tests for account normalization/validation, duplicate accounts, login and session handling, malformed/failed storage, profile/data updates, saved jobs, application submission/duplicates/statuses, route guards, job search/filters/empty state and every sort option.
- Added `npm test` between lint and build in the GitHub Pages workflow.
- Updated README features, scripts, test coverage and prototype limitations. Removed duplicated helper copy from the resume field while retaining the filename-only disclosure.
- Patched the transitive `minimatch` dependency used by the existing ESLint 10 dependency tree from vulnerable 11.0.22 to 11.0.31 within its declared range, along with its required `@isaacs/nonrecursive-glob-match` 1.1.14 package. No runtime application dependency was upgraded.

## Files changed and created

Modified: `.github/workflows/deploy.yml`, `README.md`, `package.json`, `package-lock.json`, `src/components/applications/ApplicationForm.jsx`, `src/pages/Jobs/Jobs.jsx`, `src/pages/Jobs/Jobs.css`, and this report.

Created: `vitest.config.js`, `src/testSetup.js`, `src/utils/jobSorting.js`, `src/utils/jobSorting.test.js`, `src/services/authService.test.js`, `src/context/providers.test.jsx`, `src/components/auth/routeGuards.test.jsx`, and `src/pages/Jobs/Jobs.test.jsx`.

## Tests and validation

Five test files contain **40 passing tests**. Coverage is behavior-focused and does not claim a percentage:

- `authService.test.js`: normalization, valid/invalid creation, duplicate prevention, known/unknown login, invalid stored records, session restore/logout, profile and data updates, malformed JSON, and storage failures.
- `providers.test.jsx`: save/remove persistence, invalid/duplicate application handling, preserving earlier applications, and allowed/invalid status updates.
- `routeGuards.test.jsx`: protected and public route redirects.
- `Jobs.test.jsx`: title/company/location search, filters and combined filters, clearing/empty states, and all sort choices applied to filtered results.
- `jobSorting.test.js`: ordering, missing salary placement, stable ties and input immutability.

Final validation results:

| Command | Result |
|---|---|
| `npm run lint` | Passed; exit 0, no warnings. |
| `npm test` | Passed; 5 files, 40 tests. |
| `npm run build` | Passed; Vite 8.4.5 transformed 67 modules. JS 289.64 kB (89.14 kB gzip), CSS 23.32 kB (3.67 kB gzip), HTML 0.42 kB (0.29 kB gzip). |
| `npm ls --depth=0` | Passed; expected direct dependencies are present. |
| `npm ls minimatch` | Passed; ESLint resolves `minimatch@11.0.31`. |
| `npm audit --json` | Passed; 0 vulnerabilities across 228 reported dependency instances (8 production, 221 development, 29 optional, 10 peer; categories overlap). |
| `git diff --check` | Passed; no whitespace errors. |
| Production test-file check | Passed; no test/setup filenames were found in `dist/`. |

## Audit findings resolved

- **DF-01:** A repeatable automated suite and test script now exist.
- **DF-02:** Job listing sorting is implemented and covered by component/helper tests.
- **Repeated form instruction:** Removed redundant copy and retained the resume storage disclosure.
- **Dependency advisory found during installation:** Patched the affected transitive `minimatch` version; the final online audit returned zero vulnerabilities.

## Limitations that remain

- **DF-03 / SEC-01:** Email-only browser identity and client-side route guards remain a demo limitation, not secure authentication or authorization.
- **SEC-02:** Profile and application data remain readable/editable in localStorage, as requested for the frontend prototype.
- **DF-04:** Cross-tab whole-map writes can still race. No custom synchronization was added, per scope.
- **DF-05:** Actual browser rendering, keyboard interaction, screen-reader behavior and direct-route reloads were not tested because no browser executable or browser automation tool was available.
- **DF-06 / SEC-03:** Resume contents are not uploaded; only a filename is stored, and extension validation is not content validation.
- Application statuses remain local and user-editable; listings remain local fixtures and one unverified external link.

## Accessibility, responsive and remaining manual checks

The new sort control uses a native labelled `<select>` and therefore supports standard keyboard selection. Existing global focus-visible styling remains in place. Automated tests verify accessible labels, links/buttons/combobox semantics, and empty-state text; no contrast scanner, screen reader or visual browser check was available.

Before publishing, manually inspect Find jobs and the four sort modes, combined filters, empty-state reset, registration/login/logout, profile save, save/remove, and application validation/status feedback. Check keyboard-only focus and direct-route reloads. At **320px, 375px, 768px, 1024px and 1440px**, verify the four-column desktop filter row, its two-column tablet and one-column mobile layouts, the mobile sidebar, and absence of horizontal overflow or clipped controls. These are a checklist only; none of those viewport checks is claimed as performed.

## Remaining recommendations

- Run the manual browser/viewport checklist above in a browser-enabled environment.
- Keep local identity, local data, filename-only resume handling and editable statuses clearly described as prototype behavior.
- If the application scope changes to real accounts, employer submissions or multi-device use, design server-backed identity, authorization, storage and upload behavior rather than extending browser localStorage.

## Integrity Check (Follow-up)

The branch remains `main`; no commit, push, branch change or deployment was performed. The pre-existing untracked `AUDIT_REPORT.md` was preserved and appended. Final `git status --short` shows the intended README, workflow, package/lockfile, application source and test/config additions listed above, with no unrelated file changes. `git diff --check` passes. `dist/` is ignored, and the production build contains no test/setup files.
