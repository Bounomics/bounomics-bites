# Bounomics Bites Comics
A standalone, static, graphic-novel collection; existing Economics, Business and original comic reader are untouched.

- Home: /graphic-novels/
- Embed: /graphic-novels/?bite=as-1-1-3&embed=1
- All illustrated pages are shown consecutively, in order. The vocabulary list is the single final slide. No prediction, quiz, summary or discussion slides interrupt or follow the comic.
- Add full original graphic novels to content.json. Each has an ID, qualification mappings, page images, accessible transcripts and vocabulary. Earlier supplementary teaching content remains stored for possible reuse in a separate resource, but is not shown by this reader.
- Store newly illustrated pages inside art/. The reader appends the vocabulary slide after the final illustrated page. Artwork is original AI-generated imagery. Use numbered panels read left to right, explicit speaker names in every speech balloon, a short scene heading, consistent character designs, and a panel-by-panel transcript. Distinguish hypothetical alternatives from actual events.
- The first completed graphic novel is an opportunity-cost pilot. Other subjects and qualifications can be added in batches; never show an unillustrated story as a completed graphic novel.
- Original narrated Bite linked separately.

- The vocabulary ending is rendered as a responsive comic-panel glossary, with selectable definitions and story examples. A story can supply a 3×2 or other equal-cell illustration atlas in vocabularyArt and assign the corresponding artIndex to each term. If an atlas is unavailable, the same comic-styled text panels remain readable.

## Production workflow
The production queue records the 523 source Bite IDs from the Economics (374) and Business (149) catalogues, with only finished and checked comics marked illustrated. `content.json` is the published collection; unfinished queue entries are not exposed as comics.
New comics may supply `pages[].panels` in place of a whole baked-in image. Each panel provides an illustration atlas cell, alt text, scene caption and ordered speaker-labelled dialogue. This keeps the artwork consistent and the teaching text selectable, editable and unambiguous. Existing full-page comics continue to use `pages[].image` intact. Every new comic has five narrative pages and one final six-term illustrated vocabulary slide. Qualification codes match the original Bites' syllabus mappings; internal IB subsection codes are retained.

## Narration and autoplay
The shared `narration.js` controller reads each page's existing ordered dialogue (or the original pilot transcript) and then the final illustrated vocabulary. No extra slides are created. Audio and autoplay default to on, but a deliberate Start click is required by browsers. Both toggles and reading speed are saved locally; playback ends after the vocabulary. With audio disabled, autoplay uses an adjustable reading timer. Pause resumes from the current line; Replay restarts the current slide. The live caption identifies the speaker, editable bubbles and glossary cards highlight in sync, and the original full-page image comic uses the caption/transcript instead of changing its baked-in artwork. English voices are selected from the device, preferring British and natural voices; character `voice` metadata (optional gender and pitch) helps distinguish voices. Where only one voice exists, pitch is used, and when speech is unavailable the reader offers timed reading. No audio files or external API key are required. 

## Recorded speech pilot
A page may define a `recordings` object keyed by the narration segment target. Each entry has the exact `text` and relative MP3 `src`. The controller plays that recording if its text matches the current segment, synchronises the active caption and advances after the media ends; missing or failed recordings use browser speech instead. Audio, autoplay, playback rate, pause/replay and preferences remain independent. No API key or external generation request is required at playback time.
