# Field guide and instructional plates

Two desktop concepts were rendered in Chromium using the same course material. The centered dark specimen catalog worked as a single poster but confined the course entry to its side panel. The paper field guide gave the title, start link and crystal enough room at the same time. Its open layout also carried naturally into the experiments and four-week reading list. The screenshot archive includes both designs.

The masthead uses dark ink and a vermilion ampersand on laboratory paper. The crystal is a model of a finite 4 × 4 × 4 block with 32 sodium ions and 32 chloride ions. The view uses an orthographic projection of regular coordinates. The guide lines indicate the lattice axes. The colours identify the ions in the key. The sizes are schematic. The same colour and type cues carry into the lesson figures and the landing salt explorer.

The script changes the solid/solution view together with the circuit reading and formula. The rotatable model still loads on request. The particle lab opens in its own section and loads its animation near the viewport. The static comparison remains available under reduced motion. The examiner link takes the reader directly to the examiner choice on the local profile page.

## Type

All three app faces are from [Vercel Geist 1.9.2](https://github.com/vercel/geist-font/releases/tag/v1.9.2), the current official release checked against npm. Variable WOFF2 fonts come from the pinned package and are served by the app. Geist Serif sets the display type, Geist Sans sets prose and controls, and Geist Mono sets measurements and reading labels. The Noto Sans Sinhala and Tamil script faces are served locally. The app uses no blanket font preloads. KaTeX retains its own mathematical fonts in the live and downloaded editions.

[Vercel’s Geist Serif introduction](https://vercel.com/blog/introducing-geist-serif) · [Geist npm package](https://www.npmjs.com/package/geist) · [Noto Sans Sinhala](https://fontsource.org/fonts/noto-sans-sinhala) · [Noto Sans Tamil](https://fontsource.org/fonts/noto-sans-tamil)

## Plates revised

| Surface                | Assets                                                                   | What the drawing teaches                                                                                             |
| ---------------------- | ------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------- |
| Landing and Lesson 4.1 | salt-specimen, lattice, aqueous                                          | Alternating ions in the crystal and distinct mobile ions in water. Only the landing masthead uses the 3D projection. |
| Lesson 1.1             | observations, compression, particles, syringe-evidence                   | Visible events, identical marker counts and sizes at both volumes, and the difference in spacing between states.     |
| Lesson 1.2             | mixture                                                                  | One kind of atom, one kind of molecule, and a solution containing molecules and separate ions.                       |
| Lesson 2.1             | isotope                                                                  | Six protons in each example and six versus eight neutrons. Rows are counting aids.                                   |
| Lesson 2.2             | shell-step-he, shell-step-ne, shell-step-ar, shell-step-k, shell-step-ca | Fixed ring guides and a side-by-side count for each occupied level.                                                  |
| Lesson 3.1             | periodic-first20                                                         | Main-group and period positions, atomic numbers, and the location of helium.                                         |
| Lesson 3.2             | ratio, formula-comic                                                     | Magnesium chloride charge balance and the difference between a coefficient and a subscript.                          |
| Lesson 4.1             | bond-storyboard                                                          | Transfer and a repeating slice next to dot-and-cross models of two covalent molecules.                               |
| Landing and Lesson 4.2 | conductivity, solid-salt-circuit, salt-water-circuit                     | A common circuit scale and consistent power, bulb and sample symbols.                                                |

OpenStax and Wikimedia plates were considered first. The lattice examples show the coordination and repeating geometry well, but the required local views needed ion labels, a common scale, and a comparable crystal and solution layout. The replacement geometries and line work are original. The previous water and methane source figures are recorded in [Course design and figure sources](reading-redesign.md). The package does not load remote artwork.

[OpenStax crystal lattice structures](https://openstax.org/books/chemistry-2e/pages/10-6-lattice-structures-in-crystalline-solids) · [Ionlattice-fcc.svg source and rights](https://commons.wikimedia.org/wiki/File:Ionlattice-fcc.svg) · [PhET States of Matter](https://phet.colorado.edu/en/simulations/states-of-matter) · [Sri Lankan Grade 10 Science, Unit 10](https://e-thaksalawa.moe.gov.lk/lcms/pluginfile.php/46037/mod_resource/content/2/Chap%2010%20-%20Chemical%20Bonds.compressed.pdf#page=18)

The prose pass follows [p-stack Unslop](https://github.com/Cloeille/pstack/blob/main/skills/unslop/SKILL.md). It uses concrete actions on the landing page and leaves procedural explanations beside the control that needs them.

## Visual QA follow-up

The worksheets present a solvable task before an answer reveal. A printed-style version of the syringe lab compares 100% with 50% volume at 20 °C. The full and half chambers contain the same marker count and diameter. Both the stage worksheet and offline edition expose the readings in text or a table. Still views of water name the motion in all three states.

The conductivity drawings distinguish electrodes touching solid salt from electrodes immersed in the solution. Both salt particle diagrams use the same ion size and charge cues. The new water and methane geometry pair uses original line work. The water drawing preserves the stated angle. The wedge-dash view describes the depth of methane bonds and labels their spatial angle.

[OpenStax Molecular Structure and Polarity](https://openstax.org/books/chemistry-2e/pages/7-6-molecular-structure-and-polarity) · [OpenStax Electrolytes](https://openstax.org/books/chemistry/pages/11-2-electrolytes)

Stage buttons move keyboard focus to the visible stage heading. Named lab, review, and checkpoint fragments and saved lesson positions still use the course navigation and storage rules.
