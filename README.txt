SYMPOLAB — FLAT GITHUB PAGES UPLOAD

Files:
- index.html: website entry point
- app.js: website application
- style.css: website styling
- content.json: public website content
- admin.html / admin.js / admin.css: static content editor
- sympolab_logo.jpg: supplied logo

IMPORTANT: The public website uses plain HTML, CSS and browser JavaScript. It does not load React, Babel, an icon package, or a CSS framework at runtime. No npm install or build step is required. Google Fonts are optional; system fonts are used if Google Fonts is unavailable.

GitHub Pages setup:
1. Push this project to the repository's main branch.
2. Open Settings > Pages and set the source to GitHub Actions.
3. The workflow in .github/workflows/pages.yml runs build.py, then deploys dist on each push to main.

The contact form retains its original mail-app (mailto) behaviour. Confirm the company contact details in content.json before publishing.

Content editor:
1. Visit /admin.html on the deployed site or through a local static web server.
2. Edit the site content. Save draft stores a private draft in this browser. Preview draft opens that saved draft without changing the public site.
3. Download content.json, replace the repository file, then commit and push it to publish.
4. On deployment, build.py extracts embedded project images into separate files under dist/images/projects and rewrites the deployed JSON to use those files. The source editor export stays portable as one JSON file.
5. Use Import content.json to continue editing an exported or published file in another browser.

Cloudflare Pages deployment:
1. Connect the repository to a Pages project.
2. Use main as the production branch, python3 build.py as the build command, and dist as the output directory.
3. The build creates the public website, editor, and separate project image files under dist.
4. To use the editor locally, run python3 -m http.server 8000 from the project directory and open http://localhost:8000/admin.html.
5. Add a custom domain to the Pages project once the domain is owned and available in the Cloudflare account.

This editor does not include accounts or a server-side database. Do not put private information in content.json; it is public site content. GitHub Pages serves the website and content file to everyone.
