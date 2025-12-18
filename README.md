# Process Mate

A lightweight tool to identify, structure, and improve broken processes in work and life.

## Purpose
This is a "Founder Mode" tool designed to:
1. Capture real user problems (via `index.html`).
2. Identify patterns and niches (via `analysis.html`).
3. Validate demand before building code.

## How to use

### 1. Run Locally
You don't need a server.
1. Open `index.html` in your browser.
2. Fill out the form to simulate a user (or hand your phone to a user).
3. Data is saved to your browser's **Local Storage**.

### 2. Analysis
1. Open `analysis.html` in your browser.
2. See aggregated stats on failures, urgency, and willingness to pay.
3. Use **Export JSON** to backup your data or move it to another device.

### 3. Deploy to GitHub Pages (Free)
1. Go to your repository settings on GitHub.
2. Navigate to **Pages**.
3. Select `main` branch as source.
4. Your site will be live at `https://[your-username].github.io/process_mate/`.
5. Send the link to users. Failing processes they submit will be saved to **their** browser. 
   *Note: Since there is no backend, they must click "Export Data" and email you the JSON file for you to analyze it.*

## Tech Stack
- HTML5 / CSS3 (Deep Navy Theme)
- Vanilla JavaScript
- LocalStorage (No Database)
