# Desktop verification

Run the production build with `npm run build` and `npm run start`. Use a disposable profile and fictional records.

| Surface                    | What to verify                                                                                                                                                                                                                               |
| -------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Course navigation          | Open each course tool and each unit link. Check the current page and unit styling. At 1440, 1100, 900 and 720 CSS pixels, check reflow and keyboard focus.                                                                                   |
| Examine the five-stop tour | From **Start examiner tour**, visit Observe, the particle lab, Salt explorer, Sample discussion, and the SOLO rubric. Reload and repeat the first two after saving a different stage. Check the learner profile still has its original work. |
| Lesson 1.1                 | Read Observe, Explain and Worked examples before opening Lab and review. Record particle count, marker size, temperature and 100% then 50% volume. Answer a formative question and finish the lesson.                                        |
| Lessons 1.2–4.2            | Check reading order in all 32 stages. Use the sorter, separation choices, isotope counts, shell views, periodic explorer, formula builder, bonding models and conductivity circuit. Check drawing labels at zoom.                            |
| Review and mastery         | Open Review questions by keyboard. Check short and long options, per-option feedback, focus and the distinction between mastery and optional review. Submit all five checkpoints, reload, and retake one.                                    |
| Community                  | Add a fictional reply, glossary entry and two journal notes in different tabs. Reload, then edit the same journal week from two tabs and verify the last successful save.                                                                    |
| Motion and 3D              | Change the desktop OS motion preference while a lab is open. Verify the static activity and reveal. Switch it back. Use the 3D orientation controls by keyboard and simulate unavailable WebGL.                                              |
| Media and download         | Verify media only loads after activating playback and includes captions or a transcript. Open downloaded lessons with networking disabled and verify the figures, KaTeX fonts, review and practice still render.                             |
| Failure and reset          | Block storage or trigger a quota error in a disposable profile. Verify retry and export. Simulate a failed download. Delete the disposable work only.                                                                                        |

Run the lint, format, type, content, production and analysis gates. Measure cold desktop loads and inspect lazy widget requests. The classroom pilot, bilingual review and formal teacher review require human participants.
