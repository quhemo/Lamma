# Lamma — Question sources and licensing

This attribution notice is maintained separately from the game interface.

- **[Open Trivia Database](https://opentdb.com/)** — Questions from Open Trivia DB have been translated into Arabic, adapted for the game, and checked. The source questions and their translations/adaptations are distributed under [Creative Commons Attribution-ShareAlike 4.0 International](https://creativecommons.org/licenses/by-sa/4.0/). 
- **[Wikidata](https://www.wikidata.org/)** — Structured facts from Wikidata are provided under [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/).
- **[GeoNames](https://www.geonames.org/)** — Geographic cross-check data, credited to GeoNames under its [Creative Commons Attribution license and terms](https://www.geonames.org/about.html).
- Specific source URLs, verification details, license information and adaptations for each verified addition are preserved in the machine-readable JSON source manifest in [index.html](./index.html) (element id `lamma-bank-attribution`). Wikimedia Commons photographs retain their individual author and license attribution when a photo is revealed.
- Wrong-answer buzzer: [buzzer2.wav by hypocore](https://freesound.org/people/hypocore/sounds/164089/), CC0, shortened and level-adjusted. Nine quick-chat recordings were supplied by the game's owner.

Only content covered by a stated source license is subject to that source license; no additional license is implied for other content.

### Verified daily bank additions (27 December 2026)
- [Nobel Prize data](https://api.nobelprize.org/2.1/laureates) — Nobel Prize Outreach / the Nobel Prize linked-data dataset, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), [data specification](https://data.nobelprize.org/specification/). The Arabic questions and clues adapt independently matched names, award facts and biographical metadata; no source paragraphs are reproduced.
- [UNESCO DataHub, World Heritage List (whc001)](https://data.unesco.org/explore/dataset/whc001/) — UNESCO, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/). Arabic quiz wording is adapted from matched site identifiers and country facts; this adapted question data remains under the same license.
- GBIF Secretariat (2023), [GBIF Backbone Taxonomy](https://doi.org/10.48580/d477p), [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), accessed 27 December 2026. Exact accepted taxon names were cross-checked before Arabic word-game entries were introduced.
- [Project Gutenberg catalog metadata](https://www.gutenberg.org/ebooks/offline_catalogs.html), public-domain metadata per [catalog data policy](https://www.gutenberg.org/policy/robot_access.html); titles and author identities only, no ebook text.
- [OpenFootball World Cup JSON](https://github.com/openfootball/worldcup.json), public-domain factual match records, independently compared against FIFA published results. Other official factual references (FIFA, Premier League, Saudi Pro League, Formula 1, WWE, World Athletics, Academy Awards, official game store, NASA and other named sources) are linked per question. Questions were independently worded in Arabic; no protected source prose, copyrighted audiovisual assets or lyrics were copied.

- Original arithmetic and logic puzzles contain independently calculated answers; no third-party question text is reused for these original puzzles.

### Player career expansion (28 December 2026)
- 531 unique player-career clues, including 481 additional dated senior-club paths extracted from [Wikidata](https://www.wikidata.org/) (CC0). Each entry includes its source URL; expanded entries retain selected club identifiers, start dates and recorded appearances. Dates were limited to 25 December 2026 or earlier for the new entries. Selected clubs are not necessarily the full career; ambiguous or duplicate paths were filtered. These entries were checked against the underlying structured records but not separately confirmed against an independent second source for each player.
- Football record questions retain their individual source links. Original goal commentary remains disabled.

### Daily bank expansion (28 December 2026)
- 1,196 accepted new questions, clue sets or words across all nine games, at least 100 each. Exact per-item factual source, source terms and verification date: [batch source manifest](question-batches/2026-12-28-sources.json); see [validation report](question-batches/2026-12-28-report.md).
- Wikidata structured data (CC0), World Bank indicators (see [data terms](https://data.worldbank.org/summary-terms-of-use)), Nobel Prize linked-data (CC BY 4.0), official sports/science/cultural references and original Arabic factual wording. Curated word lists are original. This is source-data validation, not a claim of a second-source audit of every entry.

### Ten-game batch (29 December 2026, private review)
- 420 new items across all ten games: [source manifest](question-batches/2026-12-29-sources.json), [report](question-batches/2026-12-29-report.md).
- [UNESCO World Heritage List (whc001)](https://data.unesco.org/explore/dataset/whc001/), UNESCO, [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/); the adapted Arabic wording stays under the same license. [Wikidata](https://www.wikidata.org/) (CC0). [OpenFootball World Cup JSON](https://github.com/openfootball/worldcup.json) (public domain). Facts only from [PubChem](https://pubchem.ncbi.nlm.nih.gov/periodic-table/), [IUPAC](https://iupac.org/what-we-do/periodic-table-of-elements/) and [Formula 1](https://www.formula1.com/).
- رتّبها now has 320 sets in 20 series; the new series are `dense`, `boil` and `arabsite`.

### رتّبها expansion (29 December 2026, private review)
- 192 further sets (12 new series of 16) for a total of 272 in 17 series. IDs of the first 80 are unchanged. Each series carries its own `src`/`refs` links in [assets/lamma-tartib.js](./assets/lamma-tartib.js).
- Checked on the publisher's pages or its indexed pages: [FIFA](https://www.fifa.com/en/tournaments/mens/worldcup/articles/world-cup-champions-1930-1978-uruguay-italy-germany-brazil-england-argentina), [UEFA](https://www.uefa.com/uefaeuro/history/news/0253-0d81c56ff408-45bf000cd5b6-1000--uefa-european-championship-roll-of-honour/), [CAF](https://www.cafonline.com/afcon2025/news/before-morocco-2025-the-champions-who-built-afcon-s-legacy/), [NASA spectrum](https://science.nasa.gov/ems/01_intro/), [BIPM](https://www.bipm.org/en/measurement-units/si-prefixes), [Royal Society of Chemistry](https://periodic-table.rsc.org/), [UN](https://www.un.org/en/about-us/growth-in-un-membership), [Nobel Prize](https://www.nobelprize.org/prizes/lists/all-nobel-prizes/all/), [UNESCO](https://whc.unesco.org/en/list/), NASA mission pages, and [Saudipedia](https://saudipedia.com/en/list-of-kings-of-saudi-arabia) (Saudi Ministry of Media; order of kings only).
- Olympic first-host years come from the IOC documents the owner's reviewer confirmed: [Olympic World Library](https://library.olympics.com/digitalCollection/DigitalCollectionAttachmentDownloadHandler.ashx?documentId=735245&parentDocumentId=161836&skipCopyright=true#page=4) and the [IOC information kit](https://stillmed.olympics.com/media/Document%20Library/Museum/Visit/TOM-Schools/Teaching-Resources/Information-Kit-on-the-Olympic-Games/Information-Kit-on-the-Olympic-Games-EN.pdf#page=70). The kit timed out when re-fetched here.
- Conventions: West Germany's 1954 and 1972 titles are listed under Germany, as FIFA and UEFA do; AFCON years are the edition CAF lists (Senegal 2021, played in 2022); melting points are rounded to a whole degree.
- Left out for lack of a source checked this session: console release dates, geological periods, players per team.

### دقّق and لفّقها (29 December 2026, private review)
- دقّق: 240 original scenes and 720 questions in [assets/lamma-daqqiq-scenes.js](./assets/lamma-daqqiq-scenes.js). All drawings are original SVG code; answers are computed from the scene itself, so no outside facts are used.
- لفّقها: 154 original Arabic sentences in [assets/lamma-laffaq-bank.js](./assets/lamma-laffaq-bank.js), each with its own source link. Check flags: `p` (108) read on the publisher's page; `s` (33) read only in search-indexed text of the publisher; `b` (13) taken from Lamma's earlier sourced batches and not re-fetched. The `s` and `b` items were not confirmed on the live page.

### رتّبها ordering sets (29 December 2026, private review)
- 80 original four-card sets (5 series of 16) in [assets/lamma-tartib.js](./assets/lamma-tartib.js), built from the owner's pre-verified fact list. Official references: [NASA](https://science.nasa.gov/solar-system/planets/planet-sizes-and-locations-in-our-solar-system/) (planet order, diameters), [FIFA archive](https://www.archives.fifa.com/fifa_world_cup) (first year hosting the men's World Cup), [UNESCO](https://whc.unesco.org/en/statesparties/SA) (Saudi inscription years), [IUPAC](https://iupac.org/what-we-do/periodic-table-of-elements/) (atomic numbers).


## 30 December 2026 (private review)
See [per-item provenance](question-batches/2026-12-30-sources.json). Nobel Prize API and official prize records, Wikidata CC0 biographical/football data, Saudi football reporting (career stations), official Formula 1/FIA records, Academy Awards Database, NASA, WWF, public-domain Arabic proverbs, MIT flag-icons, and original challenge material. The `وش قالوا؟` boards are editorial, not survey statistics. The 50 new deterministic scenes each have 3 independently answered questions. No audio, music, or broadcast materials added. No changes to برا السالفة.

### Verified daily batch — 1 January 2027
- 316 new playable questions/challenges (180 questions across 60 original visual scenes, 16 four-card ordering rounds, 120 other entries); all pre-existing question IDs retained, no changes to game or storage logic or the برا السالفة bank.
- Sources: NASA Deep Space Robotic Firsts with JAXA and ESA corroboration; Saudi Pro League / AFC / Opta; official Formula 1 standings; FIFA club champions; IOC Olympiad factsheet; Nobel biobibliographies and UN country profiles; al-Maydani and Ibn Rifa’a public-domain proverbs. Flag assets from flag-icons v7.9.0 under the existing MIT license. All editorial survey-style prompts are original, not real survey statistics. See question-batches/2027-01-01-sources.json for each addition and source.
