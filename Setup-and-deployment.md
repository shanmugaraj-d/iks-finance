# Trail Finance

Trail Finance is a same-origin FastAPI and React web app for administrators, partners and clients. The package includes editable backend and frontend code, a prebuilt interface, a Dockerfile and a Render Blueprint for a web service, PostgreSQL and persistent KYC file storage.

## Run locally on Windows

Use Python 3.12. Run the following commands in PowerShell from the extracted Finance-main directory.

```powershell
py -3.12 -m venv .venv
.\.venv\Scripts\python -m pip install -r requirements.txt
Copy-Item .env.example .env
.\.venv\Scripts\python -c "import secrets; from pathlib import Path; p=Path('.env'); p.write_text(p.read_text().replace('JWT_SECRET=', 'JWT_SECRET='+secrets.token_urlsafe(48)))"
.\.venv\Scripts\python -m app.bootstrap --email owner@example.com
.\.venv\Scripts\python run.py
```

Choose your own email address in the bootstrap command and enter your password when prompted. Open **http://127.0.0.1:8000**. Run the setup commands once. For subsequent starts, run the final command. Local development uses SQLite in `var/finance.db`.

The prebuilt interface is in `frontend/out/`. To rebuild it after editing the React components, use Node.js 22 and npm.

```powershell
cd frontend
npm ci
npm run build
cd ..
```

Restart the backend after the first frontend build. The backend serves both screens and API calls. API routes use `/api`, uploaded files use `/uploads`, and `/healthz` checks database connectivity.

## Deploy on Render

1. Put the contents of the extracted directory in a private Git repository with `render.yaml` and `Dockerfile` at its root.
2. In Render, create a **Blueprint** from that repository. Review the web service, database and disk plans and select a region before creating resources. These plans incur charges.
3. The Blueprint connects the web service to the private managed PostgreSQL database, generates a signing secret and mounts a disk at `/var/data`. The container rebuilds the frontend from source. Production cookies require HTTPS.
4. For a fresh database, open the web service's Shell and run `python -m app.bootstrap --email you@example.com`. For an existing finance database, import the data first using the next section. An imported administrator can sign in using their existing credentials.
5. Visit the web service URL and sign in. Open **Settings** to change an existing password. The system starts without a shared default login.

The supplied configuration runs one web instance with a persistent disk. Set `TZ` to the business timezone before entering transactions. The Blueprint defaults to `Asia/Kolkata`. Include both PostgreSQL and the uploads directory in backups. Restore both into staging to check documents and ledger records together.

Render documents how to deploy the container and manage the database. [Docker on Render](https://render.com/docs/docker) · [Blueprint reference](https://render.com/docs/blueprint-spec) · [Managed PostgreSQL](https://render.com/docs/postgresql-creating-connecting)

## Move the desktop database

Use the downloaded `dist/finance.db` from the newer cloud archive. Stop desktop writes and take a copy. Set `DATABASE_URL` in a trusted migration environment to the **empty** destination PostgreSQL database. If using a managed provider from outside its private network, use the provider's TLS connection settings and explicitly grant your migration host access for the transfer.

```powershell
.\.venv\Scripts\python -m app.import_sqlite "C:\path\to\copy\finance.db"
```

The importer preserves record IDs and relationships, verifies row counts per table and advances PostgreSQL sequences. It refuses a populated destination. Keep the SQLite backup until the service owner reconciles balances and documents in the new deployment. Keep database files out of Git and the Docker build context.

If you have the original desktop uploads folder, copy its `clients/` subtree to `/var/data/uploads/clients/` on the private disk. Two document records in the supplied database refer to separate files absent from the archives. Their records import successfully. Restore the original files at their recorded paths or replace the documents through the KYC screen.

## Client intake and review

All user-entered client creation fields can be omitted. A blank submission creates a client with a unique code. That code doubles as its display name until a name is supplied. A phone number enables the existing mobile login flow. An email address alone can be used for login. An intake without either contact creates no login or temporary password.

The Create Client page lists clients awaiting account setup. Staff can name a blank intake and supply its first contact here. Saving that contact issues a temporary login. After funding, an administrator can also add a first phone number using Edit Client. It retains partially entered financial terms. When the partner, category, amount, start date and applicable ROI are present, the original account posting service opens the account. A partner creating a client uses their own portfolio. An administrator can leave the partner unassigned. Existing phone, ID and file format checks still apply to supplied values.

Clients can track KYC, view their repayment-based score and submit finance, loan or chit-fund requests. Administrators can review all requests. Partners can review requests for their assigned clients. The app calculates the displayed CIBIL-style score from its own repayment records. The package does not connect to a credit bureau.

The reminder service supports optional `SMS_REMINDER_WEBHOOK_URL`, `EMAIL_REMINDER_WEBHOOK_URL` and `WHATSAPP_REMINDER_WEBHOOK_URL`, or `REMINDER_WEBHOOK_URL` as a fallback. Configure only providers your organisation has selected. An unconfigured channel is recorded as skipped. Deliver new temporary credentials privately to the client.

## Source and verification

The `app/` directory contains editable Python routers, schemas, models and services. `frontend/app/` contains the React screens, and `frontend/components/` contains shared components. The newer desktop archive contained a compiled application. The original source comments and some frontend variable names could not be recovered. The merged project builds independently of the executable.

The recovery comparison verified 237 backend definitions against the bundled Python execution instructions before the web-hosting and optional-intake changes. Local verification used PostgreSQL 17, separate synthetic users for each role, an isolated database import and a production frontend build. No cloud service was provisioned during packaging.

Run the workflow regression check from the project root. It creates a separate temporary database with synthetic records.

```powershell
.\.venv\Scripts\python -m tests.test_workflows
```

