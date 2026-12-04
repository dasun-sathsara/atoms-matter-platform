# Contribute a unit

| Unit | Contributor          | Content                       | Widgets                       |
| ---- | -------------------- | ----------------------------- | ----------------------------- |
| 1    | Bandara H.M.D.S.     | content/units/unit-1-matter   | src/components/widgets/unit-1 |
| 2    | Amalka H.K.S.        | content/units/unit-2-atoms    | src/components/widgets/unit-2 |
| 3    | Bandara J.G.J.M.R.K. | content/units/unit-3-periodic | src/components/widgets/unit-3 |
| 4    | Silva U.S.D.         | content/units/unit-4-bonding  | src/components/widgets/unit-4 |

Open a PR from your own branch. Edit your content and widget folders and add the matching manifest and dynamic registry entries. Add diagrams under public/images with a unit-prefixed filename. Coordinate shared component changes with Dasun. Keep every MDX route reachable throughout the PR.

Use Lesson 1.1 as a writing example. Keep the JSON frontmatter, four ordered stages and a total of 45 minutes. Props are JSON literals. Write for Grade 9 readers and use examples familiar to Sri Lankan students. Keep contextual chemical equations and notation in text when a visual depends on them.

| Block                             | Main props                                                                            |
| --------------------------------- | ------------------------------------------------------------------------------------- |
| KolbStage                         | stage, title, minutes                                                                 |
| DiagnosticProbe                   | id, question, options, revealNote                                                     |
| Prediction                        | prompt                                                                                |
| Diagram                           | src, alt                                                                              |
| InteractiveSlot                   | widgetId, title, height, fallbackTitle, fallbackImage, fallbackSummary, fallbackTable |
| AnimatedDiagram                   | steps of image and caption                                                            |
| GlossaryTerm / AudioGlossaryStrip | termId / termIds                                                                      |
| FormativeCheck                    | id, questions, with option labels, distinct feedback, and one correct option each     |
| MasteryCheck                      | id, unitWeight, questions, writtenPrompt, optional soloRubric                         |
| EnjoymentCard                     | kind, title, items of question, options and note                                      |
| ForumPrompt                       | threadId, title, prompt, optional checklist                                           |
| JournalPrompt                     | week, prompt                                                                          |
| VideoEmbed                        | src, poster, title, duration, transcriptFallback                                      |

Mastery checkpoint IDs are unit-1, unit-2, unit-3, unit-4, and kcl-capstone. Keep written responses visible alongside the SOLO rubric. Every widget needs a static diagram, meaningful explanation, three-column comparison table, and support for touch, keyboard access, reduced motion, and Lite Mode. Use a relative SVG path in public/images for the fallback. Prefer a diagram to media. Supplementary videos accept local MP4 or approved YouTube/Vimeo embed URLs and always need a transcript.

Check your PR at 390px and desktop with keyboard and Lite Mode, then run lint, format:check, typecheck, validate-content and build. Do not add a unit test framework.
