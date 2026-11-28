# Portfolio website

Static site (HTML/CSS/JS): no build step, ready for GitHub Pages.

```
website/
├─ index.html          home (hero + floating cat, about, disciplines, work rows, experience, playground, contact)
├─ work.html           all projects list (with filters)
├─ project.html        case-study page (loads ?p=<slug>)
├─ assets/
│  ├─ js/site.config.js   ← YOUR DETAILS (name, alias, email, socials, experience, playground)
│  ├─ js/projects.js      ← YOUR PROJECTS
│  ├─ js/main.js          animations + logic (no need to edit)
│  ├─ js/game.js          the CAT world mini game (no need to edit)
│  ├─ css/style.css       design (colours at the top in :root)
│  └─ img/logo.png        the cat logo shown in the hero
└─ work/<project-slug>/   your images & videos, one folder per project
```

## 1. Put in your details
Edit `assets/js/site.config.js`. Everything marked `PLACEHOLDER` needs replacing.
Also change "Your Name" inside the `<title>` and `<meta>` tags at the top of
`index.html`, `work.html` and `project.html` (Google reads those).

## 2. Add a project
1. Create `work/my-project/` and drop your files in it.
   Use `.jpg` or `.webp` for images (around 2000px wide is plenty) and `.mp4` for video.
2. In `assets/js/projects.js`, copy a `{ ... }` block and edit it:
   `slug: "my-project"`, `cover: "work/my-project/cover.jpg"`, and gallery paths.
3. `featured: true` puts it in "Selected work" on the home page. Every project also shows up in the hero cursor trail and as a collectible in the CAT world game.
4. Delete the placeholder projects and `work/` folders you don't need.

Keep each file under 25 MB (GitHub's limit for web uploads). Compress big videos with HandBrake.

## 3. Preview on your computer
In this folder, run: `npx http-server -p 5173`, then open http://localhost:5173

## 4. Contact form
Sign up free at https://formspree.io, create a form, and paste its ID into
`formspreeId` in `site.config.js`. Until then, the form opens the visitor's email app.

## 5. Put it online (GitHub Pages)
1. Create a GitHub account and a new **public** repo (e.g. `portfolio`).
2. Upload the *contents* of this `website` folder to the repo (or push with git).
3. Repo → **Settings → Pages** → Source: *Deploy from a branch* → `main` / `(root)` → Save.
4. Your site goes live at `https://<username>.github.io/portfolio/` within about a minute.

## 6. Use your own domain (e.g. yourname.com)
1. Buy the domain (Namecheap, GoDaddy, Hostinger, Cloudflare…).
2. GitHub repo → **Settings → Pages → Custom domain** → type `yourname.com` → Save
   (this creates a `CNAME` file in the repo).
3. At your domain registrar, open the DNS settings and add:
   - 4 × **A** records for `@`: `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - 1 × **CNAME** record for `www` pointing to `<username>.github.io`
4. Wait for DNS to update (up to a few hours), then tick **Enforce HTTPS** in Settings → Pages.
