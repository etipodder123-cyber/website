# Vishal Agarwal — Personal Website (simple build)

Plain **HTML + CSS + JS** front end, **Node.js + Express** back end. No database
(content lives in `data.json`), no payment, no scheduling. Self-managed via an
admin panel.

## Run it locally

```bash
npm install
npm start
```
Open <http://localhost:3000>. Admin at <http://localhost:3000/admin.html>.

Login: **admin** / **@#VishalGlobal@#0407** (change via env `ADMIN_PASSWORD`).

## Your photos

Put 2 photos in `public/assets/`:
- `vishal-1.jpg` — hero / 3D-model space
- `vishal-2.jpg` — About section

Or upload them from Admin → Settings (they save to `/uploads`).

> Note: I couldn't generate an AI picture or save your attached photos to disk
> automatically. Drop the real files in `public/assets/` (best quality anyway).

## What the admin panel does

- **Achievements** — add/edit/delete, photo upload, eye-toggle visibility.
- **Goals** — add goals + tasks; tick tasks → progress bar moves on the site.
- **Videos** — paste YouTube links; eye-toggle visibility.
- **Settings** — name, bio, hero text, hero/about images, socials, contact.

## Files

```
server.js            Express server + JSON API + auth + uploads
data.json            all content (auto-created on first run)
public/index.html    the website
public/admin.html    the admin panel
public/css/styles.css
public/js/main.js     renders the public site
public/js/admin.js    runs the admin panel
uploads/             admin-uploaded images
```

## Deploy (any Node host: Render / Railway / a VPS)

1. Push to GitHub (`node_modules` is gitignored — the host runs `npm install`).
2. Host runs `npm start`. Set env `ADMIN_PASSWORD` and `AUTH_SECRET`.
3. Done. (On hosts with an ephemeral disk, uploaded images/`data.json` reset on
   redeploy — fine for a simple site, or attach a persistent volume.)

The **3D model space** in the hero currently shows your photo. To add a real 3D
model later, that block in `index.html` is marked `data-model-slot="true"`.
