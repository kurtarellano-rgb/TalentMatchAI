# TalentMatch AI Dashboard UI

A responsive React + Vite + TypeScript frontend prototype based on the supplied TalentMatch AI dashboard reference.

## Requirements
- Node.js 20.19+ or 22.12+
- npm

## Run locally

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

## Build

```bash
npm run build
npm run preview
```

## Included
- Purple sidebar navigation and responsive mobile menu
- Recruitment KPI cards
- Vacancy performance table
- AI screening summary
- Quick action dialogs for vacancy creation and resume upload
- Talent rediscovery summary
- Recent activity feed
- Sample navigation pages for the remaining modules

## Prototype limitations
- All displayed numbers and applicant names are illustrative sample data.
- Upload and create-vacancy dialogs are UI demonstrations; they do not persist or upload files.
- Other navigation pages are placeholders.
- No authentication, API integration, database, OCR, or Gemini integration is included.

## Planned backend integration
Connect the UI to the TalentMatch AI Spring Boot API. Keep applicant profiles, applications, vacancy requirements, screening runs, and audit events as separate backend resources.
