# Gaon Shiksha Setu

A Hindi and English learning companion for rural families, built around a student's question about what to study after school.

**[Try the live demo](https://gaon-shiksha-setu-learning.curlyforge32.chatgpt.site/#ask)** — Select **10th ke baad kya padhu?**, open the suggested guide and compare two career routes.

## Run the placement demo

Run `node preview.mjs` in this folder. Open http://127.0.0.1:4781/ on the same computer. The project has no package dependencies. You can also open dist/index.html directly for a file-based demo. Offline caching requires localhost or HTTPS.

1. Start on Home and select **Ask a doubt**. Type **10th ke baad kya padhu?** and select **Find guidance**.
2. Save the question and open the suggested career guide. Compare computer applications with commerce, then switch one interest to a skilled trade. Explain how eligibility, duration, preparation and fees affect a student's choice.
3. Save one route and open **My notebook**. Reload the page to demonstrate persistence. Switch to Hindi to show the same saved data.
4. Try an unfamiliar question. The student can download it for a teacher. Teacher delivery and replies are future work.

## Engineering walkthrough

The browser loads a small static application. `dist/content.js` contains the bilingual lessons, practice prompts and programme references. `dist/app.js` maps routes to screens, matches study concerns against bilingual topic rules and handles the notebook. Quiz completion and saved paths use stable numeric indexes into the original catalogues. Append new catalogue entries to preserve these indexes. If reordering content, migrate saved IDs.

The application keeps progress in localStorage. A shared family browser also shares the notebook. The service worker preloads the local screens and their assets on the first online visit. Official portals need internet access. Spoken examples use the browser's available English voice.

## Scope and final-year evaluation

The prototype includes twelve original mini-lessons, five example career routes and nine speaking prompts. Official programme pages provide the admission and fee references. The National Scholarship Portal provides current scholarship information.

For a final-year pilot, ask village students to find two possible routes after Class 10, compare the costs and explain their next step. Record task completion and where help was needed. Test the revised version on the same task. Report observed results only after running the pilot. A teacher reply queue with authenticated roles would extend the private notebook into a shared support service.
