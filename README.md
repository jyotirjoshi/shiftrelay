# ShiftRelay

[Try the live app](https://jyotirjoshi.github.io/shiftrelay/)

A volunteer cancels. Nobody on standby is free for that job. Can a chain of swaps still save the event?

1. In the sample campus food drive, click **Absent** beside Asha. Dev, Mira and Isha cover the gap. All six shifts stay filled.
2. Now mark Kabir absent. Packing stays open. Use **Copy team update** to ask for help or export the original and revised assignments as CSV.
3. Clear absences and use **Edit event** to enter your own roles and volunteers. The numbers after each name are the one-based positions of the shifts they can cover, accounting for skills and availability.

### Local setup

Open index.html or run `python -m http.server 8080` in this folder and visit http://localhost:8080. No dependencies, keys or build. Run `node test.cjs` for 500 deterministic small-instance comparisons with exhaustive search.

### Why this works

Each volunteer may take zero or one shift. For n shifts the solver keeps the best assignment for each subset of occupied positions after processing each person. A new person can sit out or take one eligible empty position. The future depends only on the open positions, so inferior paths to the same subset can be discarded.

Each placement earns n+1 points and keeping the original person earns one extra. Even n retained assignments cannot outweigh one extra covered position. The baseline uses the same solver without retention bonuses. Ties depend on input order. Every absence scenario is measured against that original roster. The stress test removes each remaining assignee in turn and computes the drop in achievable coverage.

### Scope and privacy

One event per browser, up to 12 positions and 30 people. The subset count grows exponentially. Use separate positions for multiple helpers. There is no shared server, messaging integration or preference weighting. The sample is fictional. Use nicknames on shared devices. Reset demo replaces saved data. CSV is a roster export, not a backup of availability.

### Credits

OpenAI Codex generated the project idea, implementation, tests, documentation and submission materials in response to a request to build a hackathon entry. The app uses native browser APIs, original SVG and fictional sample data. Playwright was used for browser checks and screenshots. FFmpeg and Pillow were used for demo production.

### Does moving people matter?

Run `node benchmark.cjs` to enumerate every single absence and pair of absences among the eight fictional volunteers, including reserves. The baseline fills vacancies using the best available combination of reserves while keeping everyone else fixed. Both methods use the same eligibility information.

| Absences | Scenarios | All shifts filled with direct replacements | All shifts filled with ShiftRelay |
|---|---:|---:|---:|
| One | 8 | 4 | 6 |
| Two | 28 | 4 | 8 |

In 9 of 28 two-person cases, allowing reassignment covered one additional shift. In four of those nine cases that was enough to recover all six positions. These are demonstrations on a deliberately constructed example, not estimates for real events.

[Watch the captioned walkthrough](https://jyotirjoshi.github.io/shiftrelay/demo.mp4)
