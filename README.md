# IATR Website

The website and content admin for the **International Association of Transportation Regulators** ([iatr.global](https://iatr.global)).

| Piece | What it does | Where it lives |
| --- | --- | --- |
| **Next.js** | The public website | This repo → deployed on **Vercel** |
| **Payload CMS** | The admin panel at `/admin` where staff edit content and review submissions | Same app (no separate service) |
| **Postgres** | All content, submissions and staff accounts | **Supabase** |
| **Supabase Storage** | Uploaded images and PDFs | **Supabase** |

Everything runs as **one app with one database**. There is no WordPress, no plugins to update, and no server to patch.

---

## For staff: updating the website

Log in at **`https://<site>/admin`**. The dashboard lists the common tasks. In short:

- **Content → Reports / Events / Press & News / Videos / Pages**: create, edit and publish.
- **Organization → People / Committees**: leadership, advisory board, committee chairs and speakers.
- **Membership → Members**: every member, with tier, status, year joined and dues paid-through date. Search by name, agency, email or city. Use the **⋯** menu above the list to **Export** a spreadsheet (CSV/JSON) or, for Admins, **Import** one.
- **Membership → Membership Tiers**: tier names and yearly dues.
- **Submissions → Scholarship Applications**: review applications and set their status.
- **Submissions → Forms / Form Submissions**: simple forms (Contact, Hackathon sign-up) that staff can build themselves.
- **Settings → Site Settings**: announcement bar, contact info and social links.

Use **Save Draft** and **Preview**, then **Publish**. Every save is kept under **Versions**, so changes can be rolled back.

### Roles

| Role | Can do |
| --- | --- |
| **Admin** | Everything, including adding/removing staff accounts, deleting submissions and members, and importing member spreadsheets |
| **Editor** | Edit and publish all content; view and update submissions and members; export lists; edit their own account |

The first account ever created becomes an Admin automatically.

---

## For developers

### Requirements

- Node.js 22+ and pnpm (`corepack enable`)
- A Postgres database: either Docker (`docker compose up -d`) or a Supabase dev project

### Run locally

```bash
pnpm install
cp .env.example .env          # then fill in DATABASE_URL and PAYLOAD_SECRET
pnpm dev                      # http://localhost:3000  and  http://localhost:3000/admin
```

On first visit to `/admin` you'll be asked to create the first (Admin) user.

### Content model

Each collection is a file in `src/collections/`:

| Collection | File | Notes |
| --- | --- | --- |
| Pages | `Pages/` | Flexible pages built from layout blocks (from the Payload template) |
| Reports | `Reports.ts` | Reports Library; PDF attached from Documents |
| Events | `Events.ts` | Conferences, committee meetings, webinars; upcoming/past is computed from dates |
| Press & News | `Posts/` | Press releases (slug `posts`, kept from the template) |
| Videos | `Videos.ts` | YouTube link; video ID extracted automatically. Replaces the per-year video pages |
| People | `People.ts` | One record per person, reused for leadership, board, chairs and speakers |
| Committees | `Committees.ts` | Linked to People as chairs |
| Members | `Members.ts` | Private (staff only). Tier, status, year joined, dues paid through, contact, location, LinkedIn, headshot. Export/Import via `@payloadcms/plugin-import-export` (configured in `src/plugins/index.ts`) |
| Membership Tiers | `MembershipTiers.ts` | Tier names and annual dues; public read (shown on the Membership page) |
| Scholarship Applications | `ScholarshipApplications.ts` | Private; status workflow for review |
| Images / Documents | `Media.ts`, `Documents.ts` | Uploads; stored in Supabase Storage in production |
| Topics | `Categories.ts` | Shared tags for filtering reports, videos and press |
| Staff Accounts | `Users/` | Admin / Editor roles |

Globals (single-instance settings) live in `src/globals/`, `src/Header/` and `src/Footer/`.

**Database security (Supabase):** every table in the `public` schema has row-level security turned on (migration `20261215_235500_enable_rls`), and a database event trigger turns it on for tables created later. This blocks Supabase's own auto-generated Data API, so data is only reachable through Payload, which connects as the table owner and is unaffected.

**Public form submissions** (e.g. scholarship applications) must be created **server-side** through a Next.js server action using Payload's Local API. The REST/GraphQL `create` endpoints for private collections are closed to anonymous visitors on purpose.

### Changing the content model (migrations)

With a local Docker database, Payload syncs schema changes automatically while `pnpm dev` runs. **Supabase (any shared or production database) only changes through migrations** — automatic sync is switched off whenever `DATABASE_URL` isn't `localhost`/`127.0.0.1`:

```bash
# 1. Edit a collection in src/collections/...
# 2. Create a migration describing the change
pnpm migrate:create add-something
# 3. Commit the new files in src/migrations/ along with your code
```

On deploy, Vercel runs the `vercel-build` script, which applies pending migrations (`payload migrate`) and then builds the site.

After any schema change, also run `pnpm generate:types` (updates `src/payload-types.ts`) and commit it.

### Deploying (Vercel + Supabase)

1. **Supabase**
   - Project → **Connect** → copy the **Transaction pooler** connection string → `DATABASE_URL`
   - **Storage** → create a bucket named `uploads`, **private** (Payload serves files through its own access checks, so the bucket never needs to be public)
   - **Storage → S3 Configuration** → copy the endpoint and region, and create access keys → `S3_BUCKET`, `S3_ENDPOINT`, `S3_REGION`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`
   - Files uploaded on a laptop before storage was configured live in `public/media` and `public/documents` (not in git). Copy them to the bucket once, with the `S3_*` values in `.env`:
     `pnpm tsx scripts/sync-uploads-to-storage.ts` (dry run), then add `--upload`
2. **Vercel**
   - Import the GitHub repo (framework: Next.js; the build command is picked up from `vercel-build` automatically, which applies database migrations first)
   - Add every variable from `.env.example` under **Settings → Environment Variables** (leave `ALLOW_SEED` unset)
   - Set `NEXT_PUBLIC_SERVER_URL` to the deployed URL, e.g. `https://iatr-site.vercel.app`
   - Leave `ALLOW_INDEXING` unset until launch: until then every page tells search engines not to index the preview
3. Deploy, open `/admin`, and create the first Admin account (skip if the database already has one).
4. **Launch:** in Vercel → Domains, add `iatr.global`; at GoDaddy, change the DNS records to the values Vercel shows. Then set `ALLOW_INDEXING=true` and redeploy.

### Importing content from the old site

`scripts/import-iatr-content.ts` loads content extracted from the old WordPress site (pages, people, committees, events, reports, news, images, PDFs, menus). It is safe to re-run: records are matched and updated, not duplicated. Videos and membership prices are deliberately not imported.

    pnpm payload run scripts/import-iatr-content.ts <folder with content.json and images/>

### Security notes

- **Never commit `.env`** or any key. GitHub secret scanning and push protection are enabled on this repo. If a secret is ever committed, **rotate it** (deleting the file is not enough).
- Never put real member or applicant data in the repo, seed files or screenshots.
- The demo seed endpoint (`/next/seed`) **erases content** and is disabled unless `ALLOW_SEED=true` and not in production.
- Dependabot opens weekly update PRs (`.github/dependabot.yml`). Payload packages are grouped and should be upgraded together.

---

## Ownership & handoff checklist

All accounts are owned by IATR. Credentials live in IATR's shared password manager, not in this repo.

- [ ] GitHub org `iatr-nsoko`: at least two owners
- [ ] Vercel: project in an IATR **team** (Pro plan before launch)
- [ ] Supabase: project in the **IATR** organization; Pro plan before launch (free projects pause when idle)
- [ ] Domain `iatr.global` at GoDaddy: DNS points to Vercel at launch
- [ ] Stripe (membership payments): account in IATR's name *(Phase 4)*
- [ ] Staff have Editor accounts; at least two Admins exist

`docs/PAYLOAD-TEMPLATE-README.md` has the original Payload template docs (layout builder, live preview, SEO, search, redirects).
