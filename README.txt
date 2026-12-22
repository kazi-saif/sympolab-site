SYMPOLAB — FLAT GITHUB PAGES UPLOAD

Files:
- index.html: website entry point
- app.js: website application
- style.css: website styling
- content.json: public website content
- admin.html / admin.js / admin.css: static content editor
- sympolab_logo.jpg: supplied logo

IMPORTANT: This is a static-browser version of the React website. It loads React, Lucide icons and the JSX compiler from public CDNs, so visitors need an internet connection. No npm install or build step is required.

GitHub Pages setup:
1. Upload all files to the repository root (not inside a folder).
2. Open Settings > Pages.
3. Under Build and deployment, choose Deploy from a branch.
4. Select branch main and folder /(root), then Save.
5. Wait for the Pages deployment to finish.

The contact form retains its original mail-app (mailto) behaviour. Confirm the company contact details in content.json before publishing.

Content editor:
1. Visit /admin.html on the deployed site (or open it through a local static web server).
2. Edit company details, hero, introduction, services, project cards and images, process steps, About cards, and contact copy. Project images are resized and compressed, then embedded in content.json. Save draft stores a private draft in the current browser only.
3. Download content.json when ready. Replace the repository's content.json with the downloaded file and commit/push it to publish the changes.
4. Use Import content.json to continue editing an exported or published file in another browser.

Cloudflare Pages deployment:
1. Connect the kazi-saif/sympolab-site repository to a Pages project.
2. Use main as the production branch, python3 build.py as the build command, and dist as the output directory.
3. The build copies the public website files. The content editor remains available in the repository for local use.
4. To use the editor locally, run python3 -m http.server 8000 from the project directory and open http://localhost:8000/admin.html.
5. Add a custom domain to the Pages project once the domain is owned and available in the Cloudflare account.

This editor does not include accounts or a server-side database. Do not put private information in content.json; it is public site content. GitHub Pages serves the website and content file to everyone.
