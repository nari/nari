# Midnight profile
Original SVG-based profile for @nari. The intro and the categorized tech stack come from the owner's own answers. Repository cards are intentionally omitted.

## Development
- Edit profile.json for the intro and tools.
- Node.js 22.18+ required.
- Run node src/generate-cat.ts to update the cat (optional).
- Run node src/fetch-contributions.ts to refresh the public GitHub calendar. The parser checks completeness before replacing the snapshot. The live fetch has not been executed in this workspace.
- Run node src/generate-activity.ts to regenerate the city and summary.
- Run node src/generate-profile.ts and then node src/generate-themes.ts to regenerate README.md, the three theme folders and preview.html. Optionally pass --theme=morning, --theme=evening, or --theme=night to the theme generator to manually choose the README theme.
- Open preview.html in a browser. It shows the same panels as README.md, in the theme chosen when it was generated.
- Copy the project contents into the public nari/nari profile repository. The included workflow is scheduled at 13 and 43 minutes past 06:00, 16:00 and 19:00 JST (21:00, 07:00 and 10:00 UTC), because GitHub may delay or drop runs at the top of the hour; it only writes generated files. GitHub Actions queueing and image caching may delay public transitions; GitHub README cannot follow each viewer’s local clock. It may require repository Actions write permissions. Its first real run should be checked manually.

## Mobile
The tech stack is a set of Shields.io badges defined in profile.json (name, color and an optional Simple Icons logo). Every SVG panel also has a `-mobile.svg` version drawn on a 480px canvas. README.md switches to it with `<picture>` and `(max-width: 600px)`. To check it locally, open preview.html in a window narrower than 600px.

## Animations
A train runs on a separate track below the Contribution City skyline, so it never hides the graph. Each car is one week and its seven windows are the daily counts, in the calendar colors. About me is a terminal session that types two commands and prints the role and about lines from profile.json, and seven cats close the README (four and three on mobile). Each cat has three poses (back, front, relax) and two-frame grooming and yawning in src/cats, drawn on a 48x56 grid with the feet at y=52, and switches between them on its own clock. All of them are CSS animations inside the SVGs and stop when the viewer prefers reduced motion. Run node src/test-motion.ts after regenerating to check them.

## Data provenance
The initial 365 daily counts were captured from the public contribution calendar https://github.com/users/nari/contributions on 2026-12-27, for 2025-12-28 to 2026-12-27. The city uses the sum of these exact daily values (18,406); the heading of the source showed 18,625 for its last-year summary, which may cover a different boundary. We display the exact date range and sum of the plotted cells instead of assuming they match. Heatmap bins are 0, 1–24, 25–49, 50–99 and 100+; building heights are linearly scaled to the largest weekly sum. Background buildings are decorative. The last partial week is not annualized.
