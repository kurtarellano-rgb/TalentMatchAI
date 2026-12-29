# TalentMatchAI · KensAI HR workspace

This source distribution includes the React and TypeScript client, Spring Boot API, PostgreSQL migrations, automated tests and fictional example documents. Extract the folder separately to avoid leaving old administrator classes in the project. The frontend source is in `frontend/src`.

## Windows quick start

Install a JDK 21 with javac, Node.js 24 with npm, and PostgreSQL. Start the PostgreSQL service. The Maven wrapper and npm download dependencies on first use. Stop old servers on 8080 and 5173 first.

**Existing databases** — back up before starting. V1–V3 are unchanged. V4 creates vacancies, applicants, applications and activity in schema `talentmatch`. It deactivates legacy logins without an HR or ADMIN assignment. Active former HR and admin accounts keep their passwords and share exactly the same permissions. Historical role tables are retained for compatibility. There is no administrator bootstrap or role assignment on signup. Every active account has access to all recruitment records.

For a new installation only, use psql as the database owner to run these statements (skip objects you already have).

```sql
CREATE ROLE talentmatch_user LOGIN;
\password talentmatch_user
CREATE DATABASE talentmatchai OWNER talentmatch_user;
\connect talentmatchai
CREATE SCHEMA IF NOT EXISTS talentmatch AUTHORIZATION talentmatch_user;
```

The application user needs create and usage rights on this schema. If you forgot an existing role's password, use the database owner's psql session and run `\password talentmatch_user` to set a replacement.

From the extracted folder containing this README, run in VS Code PowerShell:

```powershell
node setup.cjs
notepad backend\.env
```

Setup creates a private backend configuration with a random HR signup code and leaves an existing file unchanged. Set DB_PASSWORD to your actual database password, check DB_USERNAME and DB_URL and save. This file uses Java properties syntax. Use plain values without wrapping quotes and double any literal backslashes. Existing process environment variables take precedence. If you already had an .env without HR_SIGNUP_CODE, generate a code with `node -p "require('node:crypto').randomBytes(24).toString('hex')"` and paste it after HR_SIGNUP_CODE= in that file. Keep secrets out of Git, screenshots, shared ZIPs and the frontend.

```powershell
.\start.cmd
```

The launcher starts the frontend in a separate window and the backend in the current one. Wait for Started BackendApplication. Open http://127.0.0.1:5173 and select **Create account**. Enter your name, work email, a unique password of 15–64 characters (72 UTF-8 bytes maximum) and the generated HR signup code. Then sign in. Share the code only with authorized HR personnel. It is reusable. Clear HR_SIGNUP_CODE and restart to close registration, or regenerate it for another enrollment period. Existing logins continue to work.

If starting manually, run `.\mvnw.cmd spring-boot:run` in backend. In a second terminal inside frontend run `npm.cmd ci` once, then `npm.cmd run dev`. Keep both terminals open. Use one browser hostname throughout. The Vite proxy forwards /api and keeps session cookies on the same origin.

## Test the workflow

1. Open Directory to add business units and projects. Vacancy fields also accept free text.
2. Select Register RRF and upload samples/Example-RRF.xlsx. A successful upload creates an editable draft. Verify the extracted details, required qualifications and HR assignment. Save and reopen it under Job Vacancies or use Confirm & Open Vacancy. To enter everything manually select Next Section without a file. Published criteria are frozen so application evidence stays consistent. Close or reopen the vacancy from the list.
3. Under Applicants, import samples/Example-Resume.pdf or the equivalent DOCX. Each upload creates a profile immediately. Check its fields, correct them and save. Reuse the same applicant for multiple vacancies. Equal email addresses are flagged, never automatically merged.
4. Use Add application, select an open vacancy and choose whether to extract evidence. Applicants can only be linked once per vacancy. Review the evidence snapshot, enter HR notes and set the stage. The system does not rank or automatically reject people. Edits to profiles do not rewrite old evidence.
5. View the dashboard, print Reports & Analytics, and inspect the latest 500 Activity Log entries. Recruitment and directory writes record the acting account and time.

## Enable Gemini

Local mode extracts simple labels and exact phrase matches without an API key. The samples demonstrate this mode. For real AI extraction, set GOOGLE_API_KEY and GEMINI_MODEL to a fresh working key and a text generation model available to your Google project in backend/.env. Stop both windows and run:

```powershell
.\start.cmd live
```

This enables both local loopback settings and the live provider. The header identifies the mode. Live mode sends extracted document text to Gemini and sends profile qualifications and job criteria for optional evidence matching. Use synthetic data until external processing has been approved. The original files are not retained by the application. The RRF file name, structured fields, applicant data, HR edits and evidence are stored in PostgreSQL. Check the provider's data handling requirements separately.

Supported uploads are text PDFs up to 40 pages, DOCX and, for RRF, XLSX. Maximum 5 MB and 60,000 extracted characters. Scans require prior OCR. Unsupported, unreadable or invalid documents can be entered manually. Local parsing is intended for labeled documents. Check missing or inaccurate results against the original.

## Verification and boundaries

Run `.\mvnw.cmd test` in backend against a disposable PostgreSQL database configured through DB_URL, DB_USERNAME and DB_PASSWORD. Tests use the sample files in the sibling samples folder. Run `npm.cmd run build` in frontend. The migration files must remain unchanged after application.

This is a local HR application. The workspace loads all applicant and vacancy records into memory. For a shared deployment add TLS and secure cookies, individual invitations and account recovery, rate limiting, upload isolation, retention controls, backups, pagination and a privacy and access review. The local launcher is for development only. No production deployment, mail service, OCR or live Gemini credentials are included.

### Optional browser regression

Run only with a fresh disposable local database and both servers running in local mode. This test adds fictional records. From the root install Playwright with `npm.cmd install --prefix frontend --no-save --package-lock=false playwright`, install the browser with `frontend\node_modules\.bin\playwright.cmd install chromium`, set HR_SIGNUP_CODE in the test terminal to the test server's enrollment code, and run `node frontend/tests/workflow.cjs`.
