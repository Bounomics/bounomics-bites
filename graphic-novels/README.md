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
All new comics follow the £200 Free Ticket visual standard: each narrative slide is one complete illustrated landscape page, usually three tall numbered panels with black ink borders, warm hand-drawn graphic-novel colour and cream speech balloons integrated into the artwork. Use bold character names in every balloon, unambiguous tails pointing to the speaker, short rectangular narration captions, and a natural left-to-right reading order. Maintain recognisable character appearances across all five story pages. The complete page goes in `pages[].image`; the companion transcript preserves accessible text. Do not use separately rendered HTML speech balloons for newly produced comics. Keep five story pages and one final six-term illustrated vocabulary slide. Qualification codes match the source Bites’ syllabus mappings; internal IB subsection codes are retained.

