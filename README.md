# Pencilmark

A lightweight teacher productivity toolkit built as a static site for Cloudflare Pages.

## Included tools
- Group Maker
- Random Picker
- Seating Chart
- Grade Calculator
- Lesson Timer
- Rubric Builder
- Noise Meter (optional local microphone; no recording)
- Exit Tickets

## Deploy to Cloudflare Pages
Connect this GitHub repository to Cloudflare Pages. Use:
- Production branch: `main`
- Framework preset: `None`
- Build command: leave blank
- Build output directory: `/` (root)

Then add the custom domain `pencilmark.xyz` in the Pages project settings. Ensure the domain is active in the same Cloudflare account and DNS is managed there.

This is a static frontend; no account system or student data storage is required for the included tools. Student names entered into tools are processed in the browser and are not sent to a server.
