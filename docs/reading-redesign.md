# Course design and figure sources

The lesson view uses a 213 px page rail, a reading column capped at 65 characters, and a separate stage rail. The stage controls move above the lesson when the reading column needs the space. At 850 CSS pixels the course navigation moves to the top. The sage rail separates navigation from the paper reading surface. A filled row, edge marker and heavier label identify the current location. A check marks a visited stage or completed unit. The browser palette comparison also included a neutral rail and a dark green rail.

Khan Academy’s course and unit structure suggested keeping the reading space quiet and putting practice after instruction. The course uses its own layout, palette and icons. The course uses Geist Serif, Sans and Mono under the SIL Open Font License. The local controls adapt the shadcn New York Radix button, dialog, tabs, dropdown, card, alert and form patterns. Lab diagrams and data views stay specific to the experiment.

[High school chemistry, Khan Academy](https://www.khanacademy.org/science/high-school-chemistry) · [shadcn component registry and docs](https://ui.shadcn.com/docs/components) · [Geist Font releases](https://github.com/vercel/geist-font/releases) · [Tabler icons license](tabler-license.txt)

All eight lessons teach through a familiar observation, an explanation, a worked example and the lab before the review. The five weighted checkpoints keep their original identifiers and grading. The prose pass followed [p-stack Unslop](https://github.com/Cloeille/pstack/blob/main/skills/unslop/SKILL.md) by removing duplicate prompts and using one concrete idea per sentence. KaTeX and mhchem render authored notation during the build. The downloaded lessons contain the fonts, figures, review and practice in one HTML file.

## Figure inventory

| Lesson | Local figures                                                                  | Treatment                                                                                                                                                                    |
| ------ | ------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1    | lesson-concepts observation strip, compression, particles and syringe-evidence | Local concept images for melting, boiling and capped air. Vector comparisons keep the 8 or 36 syringe markers equal in size and halve the occupied chamber.                  |
| 1.2    | samples-photo.webp, mixture and seven lesson-concepts plates                   | The sample photograph and particle diagram introduce classification. The concept plates show the residue and filtrate, then independent evaporation and distillation stages. |
| 2.1    | isotope and atom-count-neutral, atom-count-isotope, atom-count-ion             | The carbon plate holds proton count fixed. The magnesium ledger draws each mark from the same reference masses and atomic number as the builder.                             |
| 2.2    | shell-step-he, shell-step-ne, shell-step-ar, shell-step-k, shell-step-ca       | One dot per electron, with the same ring scale and a labelled occupancy column across all five neutral atoms.                                                                |
| 3.1    | periodic-first20                                                               | Original first-20 excerpt with element symbols, atomic numbers, main-group headers, and a category key.                                                                      |
| 3.2    | ratio and formula-comic                                                        | Original diagrams for the magnesium to chloride ratio and for coefficients and subscripts.                                                                                   |
| 4.1    | lattice, bond-storyboard and molecular-shapes                                  | Original ion slice, dot-and-cross storyboard, and calibrated molecular plate. The Commons sources below apply to earlier revisions.                                          |
| 4.2    | conductivity                                                                   | Original circuit comparison for fixed and mobile ions. The lesson table covers the other tested samples and the virtual bulb’s detection limit.                              |

OpenStax’s [phases and matter chapter](https://openstax.org/books/chemistry-atoms-first/pages/1-2-phases-and-classification-of-matter), [atomic symbolism chapter](https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism), and [solid state chapter](https://openstax.org/books/chemistry-2e/pages/10-5-the-solid-state-of-matter) were conceptual references. The drawings hold the same scale where a comparison depends on spacing and place counts next to the labels. No OpenStax artwork was included. [Sri Lankan Grade 10 Science, Unit 10](https://e-thaksalawa.moe.gov.lk/lcms/pluginfile.php/46037/mod_resource/content/2/Chap%2010%20-%20Chemical%20Bonds.compressed.pdf#page=18) supplies the example melting points. The 3D salt preview uses the existing course model. [Nacllattice.svg](https://commons.wikimedia.org/wiki/File:Nacllattice.svg) was reviewed for the slice convention. Its ShareAlike figure was not incorporated because the course needed a slice with individual labels and a shared, original layout.

### Observation and separation illustrations

The ten WebPs in `public/images/lesson-concepts` were generated for this course with OpenAI ImageGen, using the corrected separation sheet as a style reference for the other images. The source sheets remain with the project evidence. These are concept illustrations with hand-authored captions and alternatives. The distillation set leaves out its heater, supports and cooling hoses. Captions describe steam as invisible vapour and water droplets where they condense. All ten assets are local and embed in the two corresponding HTML downloads.

The count plates use original vector artwork. Run `node --import tsx scripts/generate-count-plates.ts` to reproduce the magnesium and shell figures from the course chemistry data and the particle plates from the course model settings.

### Reused molecular illustrations

- [Water molecule.svg](https://commons.wikimedia.org/wiki/File:Water_molecule.svg) by Sakurambo, corrected by Plenz and based in part on Solkoll’s public-domain illustration. The file is marked released into the public domain. The artwork is scaled and placed in the left comparison panel. Its paths are unchanged.
- [Methan geom2.svg](https://commons.wikimedia.org/wiki/File:Methan_geom2.svg) by Д.Ильин, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), vectorised from the [public-domain original](https://commons.wikimedia.org/wiki/File:Methan_geom2.PNG) by Antonín Vítek. The right panel changes the stroke and face colours and uses a decimal point in the angle. The geometry and atom labels are retained.

The combined SVG is local and attribution appears in the lesson and download. The other plates use original course artwork, with editable vectors for diagrams that depend on exact counts or geometry.
