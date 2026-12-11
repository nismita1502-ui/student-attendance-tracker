# Student Attendance Tracker

Frontend-only app (HTML, CSS, JavaScript). No build step or server needed.

## Run
Open `index.html` in a modern browser (Chrome, Edge, Firefox, Safari).
Password hashing uses the Web Crypto API, which needs `file://`, `localhost` or `https`.
Or run a local server: `python3 -m http.server 8000` and visit http://localhost:8000

## Demo logins
- Student: alice / student123 (also bob, carol, dan)
- Teacher: teacher / teacher123
- Admin: admin / admin123

## Files
- index.html: page shell
- style.css: styling (light and dark theme)
- script.js: logins, attendance, reports, admin tools

## Notes
Data is stored in the browser's localStorage (key `sat_db_v1`). Clear it to reset the demo data.
Passwords are salted and hashed with SHA-256, but this is a demo: a real deployment needs a backend and database.
