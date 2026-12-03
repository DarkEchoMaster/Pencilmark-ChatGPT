# Pencilmark

A lightweight teacher productivity toolkit built as a static site for Cloudflare Pages.

## Teacher tools

- Group Maker — distribute students into balanced groups.
- Random Picker — choose a student at random.
- Seating Chart — create a simple shuffled classroom layout.
- Grade Calculator — calculate percentage and letter grades.
- Lesson Timer — run a classroom activity countdown.
- Rubric Builder — create and copy a four-level rubric.
- Noise Meter — optional local microphone-based voice-level visualizer; no audio is recorded.
- Exit Tickets — generate reflection and understanding-check prompts.
- Attendance Tracker — mark present, absent, late, or excused.
- Class List — save a reusable roster locally on the current device.
- Daily Planner — format a schedule of classroom activities.
- Lesson Plan Builder — structure a lesson around a topic, goal, and time budget.
- Worksheet Maker — draft printable practice prompts.
- Quiz Builder — create quiz question outlines and an answer-key reminder.
- Flashcard Creator — format terms and definitions into a study set.
- Parent Message Builder — draft clear, respectful family communications.
- Behavior Notes — format objective observations and follow-up notes.
- Progress Snapshot — summarize entered assessment scores and next steps.
- Vocabulary Builder — create a vocabulary study sheet with definition prompts.

## Privacy

Pencilmark is a static frontend. Student names and classroom information are processed in the browser. The Class List tool stores its roster in local browser storage on the device; it is not uploaded to a Pencilmark server. Microphone access is optional and audio is analyzed locally, never recorded or transmitted.

## Deploy to Cloudflare Pages

Connect this GitHub repository to Cloudflare Pages:
- Production branch: `main`
- Framework preset: `None`
- Build command: leave blank
- Build output directory: `/` (repository root)

Add `pencilmark.xyz` as a custom domain in the Pages project settings. DNS for the domain must be managed by the same Cloudflare account.
