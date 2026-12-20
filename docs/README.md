# Remote Job Search and Pipeline Tracker


A full-stack Node.js and Express web application built for my INST 377 calss that lets users search remote job listings from the Arbeitnow API, browse open roles using a Swiper carousel, save jobs into a Supabase-backed application pipeline, and track status counts with a Chart.js pie chart.

**Live Deployment (Vercel):** https://inst377-week13-sampleapp-fa26-dusky.vercel.app
**Repository:** https://github.com/dpatel37/inst377-week13-sampleapp-fa26.git

## Target Browsers & Devices

**Desktop (Primary Target):** Modern desktop versions of Google Chrome, Mozilla Firefox, Microsoft Edge, and Apple Safari.
**Mobile & Tablet (Secondary / Best-Effort):** Modern mobile browsers on iOS (Safari) and Android (Chrome) can load the pages, though the two-column split layout and pipeline table are primarily designed for desktop viewports.

## Developer Manual

This is to guide the future developers taking over the code base

### Instalation Dependencies

Clone the repository:
git clone https://github.com/dpatel37/inst377-week13-sampleapp-fa26.git

Install teh dependencie:
npm install

Create a .env file with the Supabase Credentials

Create the jobs table in Supabase with columns matching the backend queries

### Running on a server

**Local Server:*
npm start

This runs 'nodemon -e '*'' against hte configured entry point
**Static Pages & Frontend Libraries:** `index.html`, `about.html`, and `help.html` are served alongside `styles.css` and client `index.js`, with Swiper.js and Chart.js loaded via CDN.
**Vercel Deployment:** Deployed via `vercel.json` using `@vercel/node`, with `SUPABASE_URL` and `SUPABASE_KEY` configured in Vercel environment variables.


### Running Tests

I do not have tests that run on their own but the manual tests I was carrying out are as follows:
1. Open `/` and confirm `GET /api/jobs` loads cards into the Swiper carousel.
2. Enter a keyword in the search bar, click **Search**, and confirm **Reset** restores the full list.
3. Choose a status (`Saved`, `Interview`, `Applied`), click **Save to Pipeline**, and verify `POST /api/saved-jobs` persists to Supabase and refreshes both the table and pie chart.
4. Visit `about.html` and `help.html` to verify navigation and styling.

### API Reference

I did not use `PATCH`, `PUT`, or `DELETE` yet.

`GET` `/api/jobs` Fetches remote job listings from `https://www.arbeitnow.com/api/job-board-api` and returns `data` as JSON.
`GET` `/api/saved-jobs` Queries Supabase `jobs` ordered by `id` descending and returns saved records (or `500` JSON error on failure).
`POST` `/api/saved-jobs` Reads `job_slug`, `job_title`, `company_name`, `location`, `status`, and `job_url` from the JSON body, inserts into Supabase `jobs`, and returns the inserted row.

### Known bugs and Future Roadmaps

**Known Bugs:**
I have 2 files called index.js and you have to be carefull with which one you use at what time
**Future Roadmap**
It would be nice to add PATCH and DELETE in the saved jobs so that users can edit or delete certain postings 
It would also be better if we could put in filter options for the location or company