# Youssef Academy — Beginner Keyboard & Piano Learning Platform

A responsive, modern dark-mode web application built with semantic HTML5, modern CSS3, and vanilla JavaScript. Designed for easy editing in VS Code and direct deployment on **GitHub Pages**.

## Folder Structure

- `index.html` — Main semantic HTML5 page (Overview, 20-Lecture Curriculum, Certificate Registration, Printable Certificate, and commented Google Analytics slot).
- `css/style.css` — Deep navy (`#0b1120` / `#0f172a`) & sky-blue (`#38bdf8` / `#0ea5e9`) theme with `Poppins` font, `16px` rounded cards, responsive breakpoints, and `@media print` rules.
- `js/curriculum.js` — 20-lecture curriculum data, scale progressions, and checkpoint quiz questions.
- `js/app.js` — Interactive Web Audio API keyboard, progress & quiz persistence (`localStorage`), registration validation, `sendRegistrationToBackend(studentData)` hook, and dynamic certificate generator.
- `assets/keyboard-cover.jpg` — Cover image for the overview hero.

## Deploying on GitHub Pages

1. Push the contents of the `youssef-academy/` folder to a GitHub repository (make sure `index.html` is at the repository root or in `/docs`).
2. Open **Settings → Pages** in your GitHub repository and select the branch/folder.
3. All file paths, IDs, classes, and assets use lowercase English names for full case-sensitive compatibility.

## Enabling Analytics & Backend Sync

- **Google Analytics (GA4):** Open `index.html`, uncomment the `gtag.js` block in `<head>`, and replace `G-XXXXXXXXXX` with your Measurement ID.
- **Central Student Registry:** Open `js/app.js` and edit `sendRegistrationToBackend(studentData)` to POST registrations to Google Apps Script / Google Sheets, Supabase, or Firebase.
