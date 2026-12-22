# Bounomics Bites — Complete subsection edition
This private replacement package contains 320 new stories mapped to 459 subsection links: all 131 Cambridge AS and 122 A2 three-part numbered objectives (9708, 2026–2028), and 206 Bounomics teaching subdivisions of the 31 numbered IBDP Economics topics (first assessment 2022). IB subdivisions use Bounomics identifiers, not official IB three-part numbering. 148 IB entries are common SL/HL, 58 are HL-only. Closely overlapping objectives across Cambridge and IB reuse the same story. The 58 original overview Bites are removed from the active collection; their URL codes and story IDs are retained as aliases to appropriate new subsection Bites (usually the first subsection). Every one of the 320 distinct stories has its own AI-generated editorial illustration, extracted from a separate contact-sheet panel; shared cross-curriculum mappings of the same story use the same artwork. The titles and opening lines are designed as curiosity hooks, with the economics kept on the next slide.

## Preview
Open index.html in a modern browser, or open the standalone Bounomics_Bites_Preview.html downloaded separately. Pure white backgrounds, Nunito, full-width responsive layout, narrative-first, separate concept summary, two interactive multiple-choice practice questions, discussion prompt. Every original hypothetical story closes with a question revisiting its hook.
Narration uses browser/OS speech synthesis, prioritising British English voices and permitting voice selection and playback controls. Quality depends on the device, and Google Sites embeds may restrict speech; open the direct URL if necessary. No prerecorded audio or student data collection.

## Deploy to the existing GitHub Pages repository
After review and approval, replace **index.html, style.css, app.js, content-data.js, content.json, embed-links.csv, build.py, test-logic.cjs, README.md, artwork-manifest.json and story-art/** in the existing repository root. Keep all existing images, fonts, and unrelated files. The ZIP uses the root-level asset paths of Bounomics/bounomics-bites and includes all 320 story-specific images and font files for fresh installs. The former as-subsections.json and as-subsections-data.js are no longer loaded and can be left alone; they are not part of the new active catalogue. The index uses versioned URLs to reduce stale-cache issues.
GitHub Pages will update after committing to the publishing branch. Do not overwrite unrelated repository content.

## Embed a specific subsection on Google Sites
Open the live library after deployment, choose course, and use the syllabus map's Copy embed URL button. In Google Sites choose Insert → Embed → By URL and paste. Set approximately 850–1000 px height and adjust after testing. Examples:
- https://bounomics.github.io/bounomics-bites/?embed=1&unit=CIE:1.1.3
- https://bounomics.github.io/bounomics-bites/?embed=1&unit=CIE:7.1.2
- https://bounomics.github.io/bounomics-bites/?embed=1&unit=IB:2.4.2

The included embed-links.csv lists all 459 subsection URLs with qualification, level, parent, title, and story name. Previous two-part URLs will open a corresponding replacement, not the retired overview. The previous story-id query parameter is also aliased.

## Maintain content
content.json is the sole source of truth; run python build.py to regenerate content-data.js and the standalone preview. Each story has id, title, topic, descriptions, illustration index, narrative paragraphs, closingQuestion, summary and takeaway, two prediction cards with correct zero-based option and feedback, discussion prompt, course prompts and refs. The syllabus rows map curriculum identifiers to story IDs. IB identifiers are local. Existing voices use browser speech synthesis; optionally set storyAudio and summaryAudio to hosted recordings. 
Run node test-logic.cjs to test all story stages, scoring, direct links and old URL aliases. Review the curriculum mappings and scenarios before classroom publication. Bites are topic introductions, not complete lessons or full diagram/calculation practice.

## Sources and licences
- Cambridge 9708 (2026–2028): https://www.cambridgeinternational.org/Images/697423-2026-2028-syllabus.pdf
- IB Economics guide (first assessment 2022, mirrored copy): https://thecuriouseconomist.com/wp-content/uploads/2022/11/Economics-guide-first-assessment-2022.pdf
- Illustrations: original AI-generated editorial artwork.
- Nunito: SIL Open Font License (included).

## Cambridge IGCSE Economics 0455 (2027–2029)

The Cambridge IGCSE tab adds all 113 numbered subsection objectives across six syllabus areas. Each IGCSE subsection has its own distinct Bite; 22 new original stories and illustrations complement 91 selected existing Bites. Selected shared stories include IGCSE-level explanations and practice without changing the original AS/A2/IB versions.

- Browse IGCSE: `https://bounomics.github.io/bounomics-bites/?course=IGCSE`
- Embed an exact subsection: `https://bounomics.github.io/bounomics-bites/?embed=1&unit=IGCSE:3.2.1`
- Parent-topic aliases resolve to the first mapped subsection.
- See `embed-links.csv` for all subsection links and the official [0455 2027–2029 syllabus](https://www.cambridgeinternational.org/Images/718148-2027-2029-syllabus.pdf).

### Photographic covers

Each Bite now displays a unique, AI-generated realistic photograph. The new compressed WebP contact sheets are served lazily, with an individual square scene extracted by CSS for each story; this allows the library to load efficiently. `photo-art-manifest.json` identifies every photograph's sheet and cell and records its hash. The previous art files remain as fallbacks. The photographs depict fictional teaching scenarios, not documented real events.

## Focused concept Bites
This expansion adds 32 original photographic stories and 129 supplementary teaching mappings (374 distinct Bites, 701 links overall). Existing 572 subsection links remain unchanged. The extra rows are marked **Focus** and follow their original subsection in syllabus order. Their `-focus-` URL suffixes are local Bounomics identifiers, not official syllabus codes. Related existing stories (for example tariffs, quotas, export subsidies, administrative barriers and externality types) are reused across qualifications rather than duplicated. Search by concept or the original syllabus code to find them. Each focus row has an independent embed URL in `embed-links.csv`.

## Conversational storytime update
All 374 narratives now include individually written dialogue; 66 selected stories have more extensive scene-by-scene rewrites, including the IGCSE originals, focused concept Bites and key unit examples. The remaining stories keep the established factual scenario behind their new conversational openings. The original 701 links, story IDs, illustrations, practice cards and narration/reveal behaviour remain in place. The employment-protection example's title was corrected to match its actual steel and washing-machine factory scenario.

## Multi-scene reader
Every Bite now presents its original narrative in short, sequential scenes, merging very short adjacent passages when suitable. The story plays continuously scene by scene when narration is enabled, pauses on the final question for active recall, then starts the story-specific explanation when the learner selects the concept summary. Learners can navigate with the Previous/Next buttons, horizontal swipe, or arrow keys; they can pause, replay a scene, stop, or adjust the narration voice and speed. The existing unique AI photograph remains associated with its Bite; it is reused between scenes until scene-specific photographs are supplied. Authors may optionally add `scenes` to an entry (or a course-specific version) in `content.json`: each scene has a `paragraphs` array and optional `image` (relative asset path) and `alt` fields. Existing narrative entries require no migration. All story IDs, syllabus mappings, alias URLs and practice questions remain unchanged. A school browser or embedded frame may restrict automatic speech synthesis.
