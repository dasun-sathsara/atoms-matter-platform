# Contribute a unit

| Unit | Contributor          | Content                       | Widgets                       |
| ---- | -------------------- | ----------------------------- | ----------------------------- |
| 1    | Bandara H.M.D.S.     | content/units/unit-1-matter   | src/components/widgets/unit-1 |
| 2    | Amalka H.K.S.        | content/units/unit-2-atoms    | src/components/widgets/unit-2 |
| 3    | Bandara J.G.J.M.R.K. | content/units/unit-3-periodic | src/components/widgets/unit-3 |
| 4    | Silva U.S.D.         | content/units/unit-4-bonding  | src/components/widgets/unit-4 |

Edit your own unit’s content and widget files. Add unit-prefixed assets to public/images. Add a widget ID with its component basename to that unit’s widgets.json. The generator scans the independent manifests and creates the ignored client registry with explicit lazy imports. Two unit contributors can add widgets without editing a shared registry. Next generates the registry on startup and build, and typecheck generates it for a fresh checkout.

Use Lesson 1.1 as the template. Keep JSON frontmatter and four ordered stages whose minutes add up to the lesson duration. Use JSON-literal props and clear language for a Grade 9 reader. Teach in Observe, Explain and Worked examples. Place the lab before LessonReview, then put any MasteryCheck after Review. Use Chem and MathNotation with plain spoken labels. Validate that worked examples, illustrations, and symbolic notation explain the same relationship. Use the [desktop checklist](docs/desktop-verification.md) before opening a PR.

## MDX block fixtures

These use the existing sample assets and vocabulary. Put the blocks in the correct stage for your lesson. For local media, supply the actual MP4 and caption track before adding the VideoEmbed example.

```mdx
<KolbStage stage="concrete" title="Observe ice" minutes={10}>
An ice cube changes as it warms.
</KolbStage>

<Diagram src="/images/particles.svg" alt="Three particle states" />
<ObservationStrip plates={[
  {src:"/images/lesson-concepts/melting-ice.webp",alt:"Ice in a puddle",label:"Melting"},
  {src:"/images/lesson-concepts/boiling-water.webp",alt:"Bubbles in a kettle",label:"Boiling"}
]} />
<LessonTable caption="Two particle states" headers={["Phase","Spacing"]} rows={[["Solid","Close"],["Gas","Far apart"]]} />
<Chem formula="NaCl" label="sodium chloride" />
<InteractiveSlot widgetId="particle-simulator" title="Particle model" height={360} fallbackTitle="Particle states" fallbackImage="/images/particles.svg" fallbackSummary="The same material can exist in different states." fallbackHeaders={["Phase","Spacing","Motion"]} fallbackTable={[["Solid","Close","Vibrate in place"]]} />
<AnimatedDiagram steps={[{"image":"/images/particles.svg","caption":"Compare the three arrangements."}]} />
<GlossaryTerm termId="particulate">particulate</GlossaryTerm>
<AudioGlossaryStrip termIds={["particulate","compression"]} />
<ForumPrompt threadId="before-after" title="Compare your ideas" prompt="Use one model reading in your explanation." />
<JournalPrompt week={1} prompt="What changed in your explanation?" />
<LessonReview>

<PracticeEvidence />

<DiagnosticProbe id="first-idea" question="Where are the gaps?" options={["Between dots","Inside each dot"]} revealNote="Keep your first choice for comparison." />
<WriteResponse id="model-evidence" prompt="Use your two readings to explain what happened to the particle gaps." />
<FormativeCheck id="spacing-check" questions={[{"id":"spacing","question":"What changes on pressing the plunger?","options":[{"label":"Gaps","correct":true,"feedback":"The same particles take up less space."},{"label":"Particle diameter","feedback":"Compare the unchanged marker diameter."}]}]} />
<EnjoymentCard kind="poll" title="A kettle question" items={[{"question":"What makes the cloud visible?","options":["Droplets","Water vapour"],"note":"The visible cloud is made of droplets."}]} />
<TransferCheck />

</LessonReview>

<MasteryCheck id="unit-1" unitWeight={20} questions={[{"id":"spacing","question":"What changes on pressing the plunger?","options":[{"label":"Gaps","correct":true,"feedback":"The same particles take up less space."},{"label":"Particle diameter","feedback":"Compare the unchanged marker diameter."}]}]} writtenPrompt="Use both chamber readings in your explanation." examples={["The chamber gets smaller.","The gaps get smaller, with the same particle count.","The chamber volume halves at fixed temperature and count, so smaller gaps account for the change."]} evidence={{"spacing":"CLO1"}} />
<VideoEmbed src="/videos/lesson-sample.mp4" poster="/images/particles.svg" title="Reading the particle model" duration="1 min" transcriptFallback="Describe what is said and all essential visual changes here." captionTrack="/videos/lesson-sample.en.vtt" captionLanguage="en" />
```

Use `fallbackTask` to add a static activity with a comparison column learners can reveal. Use `fallbackAlt` when the widget title does not describe the diagram. `WriteResponse` autosaves lesson practice without adding to the course grade.

Checkpoint IDs are unit-1, unit-2, unit-3, unit-4 and kcl-capstone. Map each question to one CLO. The examples should answer the written prompt at each SOLO level. Multiple-choice answers are auto-scored after explicit submission. Written responses and the recorded SOLO level are self-assessed.

Provide a local poster, transcript with essential visual description, and synchronized WebVTT captions for MP4. For a YouTube privacy-enhanced or Vimeo embed, verify the provider’s synchronized captions and declare externalCaptionsVerified={true}. Explain the external request before activation when appropriate. Show the transcript before playback.

Keep curriculum exclusions, meaningful static fallbacks, desktop zoom reflow, keyboard access and reduced motion. Keep unit-test frameworks and unit-test files out of the repository.
