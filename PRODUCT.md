# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: Sri Lankan Grade 9 to Grade 10 science students, studying on a desktop or a phone. University of Moratuwa examiners (IS 4000 Educational Technology) also review the course through the examiner tour.

## Product Purpose

A four-week bridge course on atoms, molecules and matter, following the NIE syllabus. A student should be able to explain changes in matter with a particle model, build atoms and formulae, and relate bonding to properties they can observe.

## Positioning

Eight 60-minute lessons where each idea is observed, explained, worked through and then tested in a browser lab, with narration, offline copies and a Sinhala and Tamil glossary.

## Operating Context

Four units of two lessons. Each lesson has four stages: Observe, Explain, Worked examples, Lab and review. Four unit mastery checks and a potassium chloride capstone make up the grade. Learners use a glossary, forums, a journal and a progress page. Guests need no account.

## Capabilities and Constraints

Existing Next.js app deployed on Vercel with accounts backed by Postgres. Lesson content, assessments and account behaviour stay as they are. Keyboard access, reduced motion and narrow screens down to 320px must keep working. Desktop is the first reading surface.

## Brand Commitments

Name: Atoms & Matter. The current visual design is not a commitment; the owner asked for a redesign from scratch.

Owner constraints: it must not look like corporate SaaS, and it must not be a dark theme.

## Evidence on Hand

Lesson text in `content/units/`, diagrams and photographs in `public/images/`, narration audio in `public/audio/`. There are no testimonials or usage figures, and none may be invented.

## Accessibility & Inclusion

WCAG AA contrast. Sinhala and Tamil glossary text must render in matching fonts.
