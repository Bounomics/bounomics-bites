# Bounomics Bites — Think Like an Economist

Private, static prototype. Fifty-eight original hypothetical case studies, each with six illustrated cards, two prediction checks, explanatory feedback, British English narration controls and course-specific discussion prompts. No server, logins, tracking, analytics or student data submission.

## Try it locally

Open `index.html` in a modern browser. There is no installation or internet requirement for the pages or artwork. Speech uses browser/OS text-to-speech (en-GB requested); available voices, playback and iframe permissions vary. The text is always available, including when speech is unavailable.

The included separately delivered standalone HTML preview works without the folder. The ZIP is the maintainable version.

## GitHub Pages deployment — only after approval

1. Extract the ZIP. Keep the folder `bounomics-bites` intact.
2. In the GitHub repository that hosts your existing Google Sites embeds, add this new folder on a separate branch; review changes before merging or publishing. Do not overwrite existing files.
3. Once authorised, publish using your repository's existing GitHub Pages configuration. The actual base URL depends on the repository and Pages settings.
4. In Google Sites select **Insert → Embed → By URL**, paste the URL for the Bite you want, and adjust height. Suggested starting height: 750–900 px desktop; allow scrolling on mobile. Test on the published Google Site in the intended student browser. If audio is blocked inside the iframe, open the GitHub Pages link directly.

Examples below are relative paths, not currently live links:

| Story | Embed path |
|---|---|
| Scarcity | bounomics-bites/index.html?embed=1&unit=CIE:1.1 |
| Market equilibrium | bounomics-bites/index.html?embed=1&unit=CIE:2.4 |
| Rent control | bounomics-bites/index.html?embed=1&unit=CIE:3.2 |
| GDP | bounomics-bites/index.html?embed=1&unit=CIE:4.1 |
| Balance of payments | bounomics-bites/index.html?embed=1&unit=CIE:6.3 |
| IB scarcity | bounomics-bites/index.html?embed=1&unit=IB:1.1 |
| IB equilibrium | bounomics-bites/index.html?embed=1&unit=IB:2.3 |
| IB government intervention | bounomics-bites/index.html?embed=1&unit=IB:2.7 |
| IB GDP | bounomics-bites/index.html?embed=1&unit=IB:3.1 |
| IB balance of payments | bounomics-bites/index.html?embed=1&unit=IB:4.6 |

For a direct story URL, use `?embed=1&bite=rent&course=HL`, replacing story ID/course. Course filters: AS, A2 (additional A-level content), SL, HL; CIE or IB are also supported for direct links. Remove embed=1 for normal library navigation. An unknown topic URL falls back to the library with a notice.

## Content maintenance

- **content.json**: single source of truth. It includes 53 Cambridge 9708 subtopics (29 AS, 24 additional A-level), and 31 IB subtopics. Each `syllabus` entry has course, code, group, short label, level, and an optional story ID. The mapping is at numbered-topic level, not each individual syllabus learning objective; IB topics marked SL/HL may contain HL-only material. 58 completed Bites correspond to all 84 numbered syllabus entries, with shared stories only for overlapping concepts.
- **stories**: id, title, topic, description, syllabus refs, art index (0–57 corresponding to assets/bite-0.jpg through assets/bite-57.jpg), cards, and separate CIE and IB prompts. Cards use types `hook`, `story`, `predict`, `insight`, `discuss`. Prediction cards contain options, zero-based correct index, and one feedback per option. The reader requires a choice before advancing, permits changing the response, and counts first attempts.
- Edit the JSON, then run `python build.py` to regenerate the offline `content-data.js` and standalone preview. Use a new unique story id and update syllabus.bite and story.refs together. For additional artwork add individual JPEG files and extend ART_SRC and ART_ALT in app.js and the image embedding loop in build.py.
- Run `node --check app.js` and `python test.py` (requires Playwright and a functional Chromium installation) to check content and UI.

## Sources and licences

Official curriculum references:
- Cambridge 9708 syllabus 2026–2028: https://www.cambridgeinternational.org/Images/697423-2026-2028-syllabus.pdf
- IB Economics guide first assessment 2022: https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/subject-guides/economics-guide.pdf
- IB curriculum page: https://www.ibo.org/programmes/diploma-programme/curriculum/individuals-and-societies/economics/

Story text is original, hypothetical, and not quotations from economics books. Illustrations are generated for this prototype. Nunito is distributed under its included SIL Open Font License.

## Limitations

Not an assessment or learning management system: answers and notes live in memory and reset on reload/restart. No prerecorded MP3s, account system or teacher dashboard. Audio depends on the browser's speech engine. The 84-topic map uses short original teaching labels and is intended for teacher review before publication.
