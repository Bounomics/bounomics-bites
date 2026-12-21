# Bounomics Bites — Storytime edition
58 illustrated fictional Economics stories, with all 84 mapped Cambridge 9708 and IB topic entries retained. White background, Nunito, full-width responsive layout, a separate story slide, economic concept reveal slide, then two interactive questions and a discussion prompt. No student data submitted.

## Preview
Open index.html in a modern browser. No installation is needed. The separately delivered standalone HTML includes the artwork and fonts. Narration uses browser/OS speech synthesis; choose a natural British English voice if your device offers one. The voice selector and speed setting affect playback. Voice quality varies by device, including when embedded in Google Sites. A direct browser tab can help if speech is blocked in an iframe. No prerecorded audio is included.

## Existing GitHub Pages repository
This package uses root-level image and font files, matching Bounomics/bounomics-bites. After review and approval, replace **index.html, style.css, app.js, content-data.js, content.json** in the existing repository root. Keep all existing images, fonts and other files. No changes to the Google Sites links are needed. The ZIP also supplies those image/font files for fresh installations; do not delete existing repository files. The index uses versioned stylesheet and script URLs to avoid stale caches.

For Google Sites: Insert → Embed → By URL; for example:
- https://bounomics.github.io/bounomics-bites/?embed=1&unit=CIE:1.1
- https://bounomics.github.io/bounomics-bites/?embed=1&unit=CIE:2.4
- https://bounomics.github.io/bounomics-bites/?embed=1&unit=IB:4.6

These links will show the redesigned version only after deployment. Direct story links also support ?embed=1&bite=rent&course=HL. Filters: AS, A2, SL, HL, CIE, IB. Set the Google Sites frame height to approximately 850–1000 px and adjust after testing. The continuous story may scroll vertically.

## Maintain content
content.json is the source of truth. Each story contains a unique id, title, topic, description, art index, context, narrative paragraphs, a closingQuestion that revisits the title before revealing the answer, a summary (title, context, explanation, takeaway), original cards (including the two prediction questions, their correct zero-based option and feedback), course prompts and syllabus refs. Edit the narrative and summary to change the story; practice uses the prediction cards. Optionally add separate storyAudio and summaryAudio fields pointing to hosted MP3s of the narrative and concept explanation respectively; each slide uses its own recording before browser narration. No recorded MP3s are supplied.

Run python build.py to regenerate content-data.js and the standalone preview. To add stories, update the art list/alt text in app.js and the syllabus mapping. All 84 numbered topic entries have mapped stories; overlapping concepts share stories rather than reproducing syllabus text. Some IB SL/HL entries include HL-only material. 
Run node test-logic.cjs to verify all story flows and direct topic links, and node --check app.js for syntax.

## Sources and licences
- Cambridge 9708 (2026–2028): https://www.cambridgeinternational.org/Images/697423-2026-2028-syllabus.pdf
- IB Economics (first assessment 2022): https://www.ibo.org/globalassets/new-structure/university-admission/pdfs/subject-guides/economics-guide.pdf
- Illustrations: original AI-generated editorial artwork.
- Nunito: SIL Open Font License (included).
