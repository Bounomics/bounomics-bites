# Bounomics Business Bites

Separate from the Economics collection, this static reader contains 149 original, fictional case stories and 258 syllabus links. Every story has three narrative scenes, a closing question, optional concept recall, a narrated explanation and takeaway, one interactive multiple-choice item with feedback, and a discussion prompt. The photographs are AI-generated; 149 distinct tiles, including newly generated Business photos and relevant photographs shared from the Economics asset library. A photograph is reused within its own story's scenes. Speech uses the browser's installed voices (en-GB preference); voice availability and fluency vary by device.

## Qualification scope

- Cambridge International AS & A Level Business 9609: 116 numbered subsections, 2026–2028 and 2029 syllabus structure; 9 additional local focus links.
- Cambridge IGCSE Business 0264: 61 numbered subsections, 2027–2029; 7 local focus links. This is the successor to 0450 from the March 2027 series; 0450 is not separately mapped.
- IB DP Business Management: current first-assessment-2024 course, 37 numbered topics, 15 toolkit links, 13 additional local focus links. Toolkit and focus codes are local identifiers. IB SL omits HL-only links.
- Stories introduce the topics: they are not a substitute for teaching every syllabus learning outcome. Shared stories may have multiple relevant mappings.

## Google Sites

Choose a qualification, expand the syllabus map, and click **Copy embed URL** beside the desired topic. In Google Sites choose Insert → Embed → By URL, paste the link, and resize the embed. e.g. `https://bounomics.github.io/bounomics-bites/business/?embed=1&unit=CIE:5.3.1`. All 258 URLs are in embed-links.csv.

## Content maintenance

`stories.txt` contains the original authoring records; `art-map.json` maps new photos. Run `python business/build.py` from the repository to regenerate central `content.json`, its offline-friendly JavaScript mirror, and embed-links.csv. The script uses the existing root Economics content and photo-art manifest. `node business/test-logic.cjs` tests all story flows, mappings, spoiler labels, unique photos and simulated narration. No student data is collected.
