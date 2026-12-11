# Course design and figure sources

The lesson view uses a 213 px page rail, a reading column capped at 65 characters, and a separate stage rail. The stage controls move above the lesson when the reading column needs the space. At 850 CSS pixels the course navigation moves to the top. The sage rail separates navigation from the paper reading surface. A filled row, edge marker and heavier label identify the current location. A check marks a visited stage or completed unit. The browser palette comparison also included a neutral rail and a dark green rail.

Khan Academy’s course and unit structure suggested keeping the reading space quiet and putting practice after instruction. The course uses its own layout, palette and icons. The course uses Geist Serif, Sans and Mono under the SIL Open Font License. The local controls adapt the shadcn New York Radix button, dialog, tabs, dropdown, card, alert and form patterns. Lab diagrams and data views stay specific to the experiment.

[High school chemistry, Khan Academy](https://www.khanacademy.org/science/high-school-chemistry) · [shadcn component registry and docs](https://ui.shadcn.com/docs/components) · [Geist Font releases](https://github.com/vercel/geist-font/releases) · [Tabler icons license](tabler-license.txt)

All eight lessons teach through a familiar observation, an explanation, a worked example and the lab before the review. The five weighted checkpoints keep their original identifiers and grading. The prose pass followed [p-stack Unslop](https://github.com/Cloeille/pstack/blob/main/skills/unslop/SKILL.md) by removing duplicate prompts and using one concrete idea per sentence. KaTeX and mhchem render authored notation during the build. The downloaded lessons contain the fonts, figures, review and practice in one HTML file.

## Figure inventory

Static reading and worksheet plates use a 38 rem maximum. The three-picture observation strip uses 34 rem. The separation drawings sit beside their captions in 12.5 rem picture tracks. Steps retain a common image aspect ratio so controls stay in place. The salt specimen sits in a 10 rem picture track. Live interactive models keep their own dimensions. The downloaded lesson reuses earlier figures by link when the same diagram appears in a worksheet.

| Lesson | Local figures                                                                  | Treatment                                                                                                                                                                 |
| ------ | ------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.1    | lesson-concepts observation strip, compression, particles and syringe-evidence | Local concept images for melting, boiling and capped air. Vector comparisons keep the 8 or 36 syringe markers equal in size and halve the occupied chamber.               |
| 1.2    | samples, mixture and seven lesson-concepts drawings                            | The sample drawing and particle diagram introduce classification. The concept plates show the residue and filtrate, then independent evaporation and distillation stages. |
| 2.1    | isotope and atom-count-neutral, atom-count-isotope, atom-count-ion             | The carbon plate holds proton count fixed. The magnesium ledger draws each mark from the same reference masses and atomic number as the builder.                          |
| 2.2    | shell-step-he, shell-step-ne, shell-step-ar, shell-step-k, shell-step-ca       | One dot per electron, with the same ring scale and a labelled occupancy column across all five neutral atoms.                                                             |
| 3.1    | periodic-first20                                                               | Inline and worksheet chart generated from the explorer’s first-20 element data. Category key uses both marker shapes and colour.                                          |
| 3.2    | ratio and formula-comic                                                        | Original net-charge ledger and separate molecule groups for comparing coefficients and subscripts.                                                                        |
| 4.1    | dry-salt, lattice, bond-storyboard and molecular-shapes                        | Salt specimen drawing, original alternating-ion slice and compact electron ledger. The calibrated molecular geometry plate retains its source credits.                    |
| 4.2    | conductivity                                                                   | Original three-state circuit diagram shows electrodes in contact with the crystal or immersed in liquid. The worksheet table covers all five lab samples.                 |

OpenStax’s [phases and matter chapter](https://openstax.org/books/chemistry-atoms-first/pages/1-2-phases-and-classification-of-matter), [atomic symbolism chapter](https://openstax.org/books/chemistry-2e/pages/2-3-atomic-structure-and-symbolism), and [solid state chapter](https://openstax.org/books/chemistry-2e/pages/10-5-the-solid-state-of-matter) were conceptual references. The drawings hold the same scale where a comparison depends on spacing and place counts next to the labels. No OpenStax artwork was included. [Sri Lankan Grade 10 Science, Unit 10](https://e-thaksalawa.moe.gov.lk/lcms/pluginfile.php/46037/mod_resource/content/2/Chap%2010%20-%20Chemical%20Bonds.compressed.pdf#page=18) supplies the example melting points. The 3D salt preview uses the existing course model. [Nacllattice.svg](https://commons.wikimedia.org/wiki/File:Nacllattice.svg) was reviewed for the slice convention. Its ShareAlike figure was not incorporated because the course needed a slice with individual labels and a shared, original layout.

### Observation and separation illustrations

All lesson figures, including the observation, separation and sorting-game art, are original vector drawings made for this course. Captions describe steam as invisible vapour and water droplets where they condense. The distillation set leaves out its heater, supports and cooling hoses.

Run `node --import tsx scripts/generate-figures.ts` to redraw every figure. It reads the course chemistry data and particle model settings, writes a stacked `.sm.svg` copy of each multi-panel figure for narrow screens, and updates `src/lib/figure-sizes.ts`. Edit the generator, not the SVG files.

The periodic table uses the course’s explorer data. The ratio and electron figures preserve the lesson’s charges, counts and notation. The circuit symbols and sample outlines were drawn for the virtual three-state comparison. [OpenStax Chemistry 2e §2.6](https://openstax.org/books/chemistry-2e/pages/2-6-ionic-and-molecular-compounds) and [Chemistry: Atoms First 2e §11.2](https://openstax.org/books/chemistry-atoms-first-2e/pages/11-2-electrolytes) were used as cross-checks for ionic compounds and charge carriers. The circuit diagram is an original illustration.

### Reused molecular illustrations

- [Water molecule.svg](https://commons.wikimedia.org/wiki/File:Water_molecule.svg) by Sakurambo, corrected by Plenz and based in part on Solkoll’s public-domain illustration. The file is marked released into the public domain. The artwork is scaled and placed in the left comparison panel. Its paths are unchanged.
- [Methan geom2.svg](https://commons.wikimedia.org/wiki/File:Methan_geom2.svg) by Д.Ильин, [CC0 1.0](https://creativecommons.org/publicdomain/zero/1.0/), vectorised from the [public-domain original](https://commons.wikimedia.org/wiki/File:Methan_geom2.PNG) by Antonín Vítek. The right panel changes the stroke and face colours and uses a decimal point in the angle. The geometry and atom labels are retained.

The combined SVG is local and attribution appears in the lesson and download. The other plates use original course artwork, with editable vectors for diagrams that depend on exact counts or geometry.
