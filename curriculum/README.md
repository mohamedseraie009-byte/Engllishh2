# Curriculum Data Directory (`/curriculum`)

This folder organizes **LinguaKids AI** content following the Algerian Competency-Based Approach (CBA) hierarchy:

`Cycle -> Level (JSON) -> Sequences -> Sections -> Learning Situations + Formative Assessment`

## Official Syllabus Status Convention

Every level JSON file includes an `officialSyllabusPlaceholder` object:

- **Primary (`3AP`, `4AP`, `5AP`)**: Aligned with the uploaded official CNP / Ministry of National Education Didactic Guides (`OFFICIAL_CNP_GUIDE_2023` for Year 3 & Year 4 Primary; `OFFICIAL_CNP_GUIDE_2024` for Year 5 Primary), including all official sequences, sections, phonics, listening scripts, and reading texts.
- **Middle (`1AM–4AM`), Secondary (`1AS–3AS`), and Professional (`PRO`)**: Preserve `PLACEHOLDER_FOR_OFFICIAL_MEN_SYLLABUS` so official Ministry/ESP syllabus directives can be pasted directly without invented claims:

```json
"officialSyllabusPlaceholder": {
  "status": "PLACEHOLDER_FOR_OFFICIAL_MEN_SYLLABUS",
  "pasteOfficialSyllabusHere": "PASTE OFFICIAL ALGERIAN MINISTRY OF NATIONAL EDUCATION SYLLABUS TEXT / COMPETENCIES HERE",
  "targetCompetenciesPlaceholder": [],
  "officialReferenceNote": "Starter sample sequence provided for structural preview only. Replace or expand with official syllabus directives."
}
```

### Pedagogical Rules Enforced by Schema
- **Primary (3AP–5AP)**: Oral-first (`listening`, `speaking`), max 5–7 new words per lesson section, warm everyday themes (family, school, home, playtime, pets, birthday, jobs, hobbies, amenities, directions, holidays, travelling). Avoid metalinguistic reading/grammar jargon in learner prompts.
- **Middle (1AM–4AM)**: Reading comprehension, grammar in context, written production, aligned with **BEM** preparation.
- **Secondary (1AS–3AS)**: Text analysis, structured essays, project work, aligned with **Baccalaureate** streams.
- **Professional**: Workplace English (CEFR B1–C1) covering emails, meetings, interviews, and presentations.
