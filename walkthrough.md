# Security Summary

This report summarizes the security review and fixes applied to **Teachlora AI Prompt Generator Ultimate 2027** across the Express API server, provider policy layer, client upload/import workflows, and the Supabase multi-tenant database blueprint.

### Reviewed Files

- `server.ts`
- `src/server/providerRoutes.ts`
- `src/engine/providerPolicy.ts`
- `src/data/cloudSchemaBlueprint.ts`
- `src/App.tsx`
- `src/components/PromptWorkspace.tsx`
- `src/components/TemplateMarketplace.tsx`
- `src/components/BatchProduction.tsx`
- `src/components/ProvidersAndUsage.tsx`
- `src/__tests__/api.test.ts` & `src/__tests__/teachlora.test.ts`
- `bun.lock` (`bun audit` across 279 packages)

### Issues Resolved

| Area | File | Line | What Was Happening | Impact | Status | How It Was Fixed |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| Server Budget & Spend Enforcement | `src/server/providerRoutes.ts` | 45, 377–385, 505, 566 | `POST /api/providers/execute` trusted `monthlyBudgetUsd` and `currentMonthSpendUsd` sent in the client request body instead of capping against the server's environment budget and server-tracked cumulative spend. | A client could send `{ monthlyBudgetUsd: 500, currentMonthSpendUsd: 0 }` to bypass the `$0.00` Zero-Cost Development Mode ceiling or spend past configured provider funds. | Fixed | Enforced `Math.min(clientBudget, serverBudgetCap)` from `TEACHLORA_MONTHLY_BUDGET_USD`, tracked `serverTrackedSpendUsd` server-side across calls, and enforced `Math.max(clientSpend, serverTrackedSpendUsd)`. |
| SSRF URL Filtering & Redirects | `src/engine/providerPolicy.ts`, `src/server/providerRoutes.ts` | 21–62, 218, 273, 479, 547 | `isSafeExternalHttpsUrl` missed bracketed IPv6 loopback (`[::1]`), link-local (`fe80::`), ULA (`fc00::`/`fd00::`), IPv4-mapped IPv6 (`::ffff:127.0.0.1`), CGNAT (`100.64.0.0/10`), `*.localhost`/`*.internal`, and URL credentials; outbound `fetch` calls also followed HTTP redirects by default. | A misconfigured router URL or HTTP `301`/`302` redirect could cause the server to send bearer tokens or probe internal/cloud-metadata endpoints. | Fixed | Updated `isSafeExternalHttpsUrl` to strip IPv6 brackets, reject credentials, block all private/reserved IPv4/IPv6/CGNAT/internal ranges, and set `redirect: 'error'` on all server `fetch()` calls. |
| Raw Upstream Error Exposure | `src/server/providerRoutes.ts` | 491–496 | Failed OpenAI responses read and forwarded up to 220 characters of the raw upstream response body to the client. | Internal upstream error text or formatting details could leak unnecessarily to the browser. | Fixed | Replaced raw upstream response text forwarding with a concise HTTP status code message matching the OmniRoute adapter. |
| Cross-Tenant RLS Check | `src/data/cloudSchemaBlueprint.ts` | 60–97 | PostgreSQL RLS policies on `projects`, `prompts`, and `usage_ledger` checked `auth.uid() = user_id` without verifying that `tenant_id` belonged to the authenticated user. | In future multi-tenant cloud deployments, a user could reference another owner's `tenant_id` when inserting or updating rows. | Fixed | Added explicit `USING` and `WITH CHECK` clauses verifying `auth.uid() = user_id` and `tenant_id in (select id from public.tenants where owner_id = auth.uid())`. |
| Safe HTTP Headers | `server.ts` | 18–23 | Express responses did not set `X-Content-Type-Options`, `Referrer-Policy`, or `Permissions-Policy` headers. | Browsers lacked MIME-sniffing protection and explicit referrer/permission restrictions. | Fixed | Added response header middleware setting `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()` (keeping iframe embedding intact). |
| Client Link & Import Size Bounds | `src/App.tsx`, `src/components/PromptWorkspace.tsx`, `src/components/TemplateMarketplace.tsx`, `src/components/BatchProduction.tsx`, `src/components/ProvidersAndUsage.tsx` | 488–529, 849–860, 201–208, 58–63, 695–702 | File upload handlers read arbitrary file sizes into memory, `BackupSchema` lacked array/string length bounds, and `liveExecutionOutput.externalUrl` rendered without runtime HTTPS validation. | Oversized JSON/CSV imports could freeze the browser tab, and unvalidated external URLs could render unsafe link schemes. | Fixed | Enforced a 5 MB upload size limit across all JSON/CSV file inputs, added `.max()` limits to `BackupSchema` strings and arrays, and guarded `externalUrl` links with `isSafeExternalHttpsUrl()`. |

### Safeguards Verified

| Area | File | Line | What Was Checked | Result | Details |
| :--- | :--- | :--- | :--- | :--- | :--- |
| Server-Only Secrets | `src/server/providerRoutes.ts`, `src/` | 150, 201, 256, 395, 466, 535 | Checked all client and server files for API key exposure. | Verified | `GEMINI_API_KEY`, `OPENAI_API_KEY`, `OMNIROUTE_API_KEY`, and Supabase service keys are read solely from server `process.env` and never bundled or sent to the browser. |
| Unsafe HTML / Code Execution | `src/`, `server.ts` | All | Scanned codebase for raw HTML injection, `eval`, `new Function`, and child-process shell calls. | Verified | Zero occurrences of `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, or shell execution exist; React JSX escaping protects all rendered prompt content. |
| Package Dependencies | `bun.lock` | All | Audited installed dependencies for known CVEs using `bun audit`. | Verified | Checked 279 packages — 0 vulnerabilities found. |
| Explicit Cost Approval & Zero-Cost Default | `src/server/providerRoutes.ts`, `src/engine/providerPolicy.ts` | 360–366, 125–132 | Verified default startup and live execution confirmation gates. | Verified | Startup requires zero API keys, defaults to `MOCK` (`$0.00`), and returns HTTP `403` when `userApprovedCost` is false. |

---

## PoC Verification

All fixes were verified after the final code edit using automated Vitest integration/unit tests, TypeScript checks, production compilation, and live HTTP requests against the restarted Express server on port `3000`.

### 1. Server Budget Ceiling & Spend-Ledger Enforcement

- **Scenario**: A browser client attempts to bypass the server's `$0.00` monthly budget cap (or an active `$0.01` cap whose balance has already been spent) by submitting `{ monthlyBudgetUsd: 500, currentMonthSpendUsd: 0 }` to `POST /api/providers/execute`.
- **Verification**:
  - Live `curl` test against `http://127.0.0.1:3000/api/providers/execute`:
    ```bash
    curl -s -w "\nHTTP:%{http_code}\n" -X POST http://127.0.0.1:3000/api/providers/execute \
      -H "Content-Type: application/json" \
      -d '{"providerId":"openai","mode":"hybrid","promptText":"Create an interactive worksheet on mitosis for Grade 8 biology students.","resourceType":"worksheet","userApprovedCost":true,"monthlyBudgetUsd":500,"currentMonthSpendUsd":0}'
    ```
  - **Observed Result**: Returned `HTTP:402` with `{"ok":false,"action":"blocked-budget","externalUrl":"https://chatgpt.com","error":"Paid provider \"openai\" is blocked because Monthly AI Budget is set to $0.00 (Zero-Cost Development Mode). Keep MOCK/Gemini Free Tier or explicitly raise your budget cap."}`.
  - Automated Vitest test in `src/__tests__/api.test.ts` additionally verified that when `TEACHLORA_MONTHLY_BUDGET_USD="0.01"` and `initialMonthSpendUsd: 0.01`, sending `currentMonthSpendUsd: 0` is also rejected with `HTTP 402` (`blocked-budget`).

### 2. SSRF URL Validation & Redirect Blocking

- **Scenario**: Verify `isSafeExternalHttpsUrl` blocks IPv6 loopback/private aliases, CGNAT addresses, internal `.localhost`/`.internal` domains, and embedded URL credentials while permitting valid HTTPS endpoints.
- **Verification**:
  - Executed `npm test` (`src/__tests__/teachlora.test.ts`).
  - **Observed Result**: Confirmed `https://openrouter.ai/api/v1` passes (`true`) while `https://[::1]/api`, `https://[::ffff:127.0.0.1]/`, `https://[::ffff:7f00:1]/`, `https://[fe80::1]/`, `https://[fd00::1]/`, `https://100.64.0.1/`, `https://api.localhost/`, `https://service.internal/`, and `https://user:pass@openrouter.ai/api` all return `false`. All outbound `fetch()` calls in `src/server/providerRoutes.ts` include `redirect: 'error'`.

### 3. Live Security Headers & Build/Test Suite Health

- **Verification Commands & Observed Results**:
  - `curl -s -D - http://127.0.0.1:3000/api/health` -> `HTTP/1.1 200 OK` with headers `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy: camera=(), microphone=(), geolocation=()`, and body `{"status":"ok","defaultMode":"mock","monthlyBudgetUsd":0,"zeroCostDevMode":true,"startupBlocked":false}`.
  - `npm test` -> `2 passed (2)`, `27 passed (27)` (`api.test.ts`: 10 tests, `teachlora.test.ts`: 17 tests).
  - `npm run lint` (`tsc --noEmit`) -> Passed with zero errors.
  - `npm run build` (`compile_applet`) -> Build succeeded cleanly.
