# DE Zoomcamp weekly plan

A static site that turns the [DataTalksClub Data Engineering Zoomcamp](https://github.com/DataTalksClub/data-engineering-zoomcamp) into a 12-week study plan. Each week has the lessons to watch, step-by-step commands, three practice problems (easy, medium and hard) with hidden answers, the homework, and a "done when" checklist. Progress is saved in the browser.

Source commit: `a66ad5da2598d7ac147b37eec29632c93f4b1d9d`.

## Run it locally

Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 3000
```

Then open http://localhost:3000.

## Publish on GitHub Pages

1. Make a repository and push these files to the `main` branch:

   ```bash
   git init
   git add .
   git commit -m "Add weekly Zoomcamp plan"
   git branch -M main
   git remote add origin https://github.com/<you>/<repo>.git
   git push -u origin main
   ```

2. In the repository go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to *Deploy from a branch*.
4. Choose the `main` branch and the `/ (root)` folder, then **Save**.
5. The site is at `https://<you>.github.io/<repo>/` after a minute or two.

There is no build step. `.nojekyll` stops GitHub from running Jekyll on the files.

## Files

```
index.html          Overview, roadmap, progress
week.html           One week, rendered from ?w=1 … ?w=12
project.html        Final project guide and rubric
assets/data.js      Course links and weeks 1–4; data-2.js and data-3.js add weeks 5–12
assets/practice.js  Practice problems for weeks 1–4; practice-2.js and practice-3.js add weeks 5–12
assets/app.js       Rendering, check marks, copy buttons, answer reveals
assets/styles.css   Styles
```
