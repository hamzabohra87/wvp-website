# Photo slots

Every photo on the site is a named slot in `src/data/images.ts`. To swap one, see "Replace a photo" in `CLAUDE.md`.
All photos currently come from the old westvalleyperio.com. None show Dr. Katie Martin (she has left the practice).

| Slot | Where it appears | Current file | Notes |
|---|---|---|---|
| `homeHero` | Home banner (right half) | `team-bohra-staff.jpg` | Dr. Bohra + three team members (cropped on purpose: a former team member is cut out; don't restore the wider original) |
| `homeIntro` | Home "Empowering healthy smiles" | `assistant-endoscope.jpg` | |
| `homeTechnology` | Home "Technology" | `operatory-perioview.jpg` | |
| `aboutHero` / `insuranceHero` | About / Insurance banners | `office-operatory.jpg` | |
| `teamHero` / `painlessHero` / `painlessCare` | Team / Painless Gum Surgery | `team-bohra-staff.jpg` | |
| `servicesHero` / `toothModel` | Services banner, Bad Breath banner | `tooth-model-tray.jpg` | |
| `perioviewExplorer` | Scaling and Root Planing page (section photo) | `perioview-explorer-closeup.jpg` | PerioView explorer at the gumline; photo from the PerioView company site |
| `patientHero` / `xrayConsult` | Patient Info banner & forms; Gum Disease & Implants pages | `xray-consult.jpg` | stock photo from old site |
| `schedulingHero` / `perioviewHero` / `perioviewRoom` | Scheduling banner, PerioView page | `operatory-perioview.jpg` | |
| `contactHero` / `laserHero` / `laserTreatment` | Contact, Laser, Painless, PerioView pages | `assistant-endoscope.jpg` | |
| `gumDiseaseHero` / `gumExam` | Gum Disease banner, Tissue Grafting page | `gum-exam.jpg` | stock photo from old site |
| `scalingHero` / `scalingTreatment` | Scaling & Root Planing | `scaling-treatment.jpg` | stock, only 940 px wide; replace with a larger photo if available |
| `implantsHero` / `implantModel` | Dental Implants, All-on-X | `implant-model.jpg` | stock photo from old site |
| `allOnFourHero` / `allOnFourModel` | All-on-X | `all-on-four-model.jpg` | 940 px wide |
| `graftingHero` / `healthyGums` | Tissue Grafting | `healthy-gums.jpg` | 940 px wide |
| `aboutOffice` | About "Our practice", Home & About video posters, Laser page | `office-operatory.jpg` | Cropped to hide the gas tank and hoses |
| **`aboutGroup`** | Not shown yet | **placeholder** | Wanted: group photo of Dr. Bohra and Dr. Chen (portrait 4:5). When it arrives, set the About page `difference.image` to `aboutGroup` |
| `drBohra` / `drChen` | Home + Team portraits | `dr-*.jpg` | 2:3 portraits |

Logos: `public/images/logos/` (insurance: Delta Dental, MetLife, Cigna, Aetna). Brand artwork: `src/assets/brand/` (`wvp-mark.png` = the diamond used in the header/footer; `wvp-logo.png` = the original full logo, kept for reference).

## Banners for symptom, office and guide pages

`bleedingGumsHero`, `recedingGumsHero`, `looseTeethHero`, `badBreathHero`, `gumPainHero`, `periodontistHero`, `referringHero`, `surpriseHero`, `avondaleHero`, `maintenanceHero`, `extractionHero`, `ridgeHero`, `sinusHero`, `nightGuardHero` reuse the photos above (real photos of a night guard, or of extraction/bone-graft and sinus-lift cases, would be better: send them and point those slots at them). Real photos of each office (outside, front desk, a treatment room) would make the Surprise and Avondale pages stronger: send them and point `surpriseHero` / `avondaleHero` at them.

All banners now have descriptive alt text (it helps image search and AI tools), and each treatment, symptom, office and doctor page gets its own 1200×630 social-share image cut from its banner at build time.

## Dr. Bohra: teaching & lecturing (his profile page, `#teaching`)

Slots `teachPittPeriodontics`, `teachPittResidents`, `teachLecture`, `teachHandsOn`, `teachEndoscopyLecture`, `teachResidentsPerioview` (files `teaching-*.jpg`), supplied by the practice in Dec 2026. Captions live in `src/content/doctors.json` → `teaching.photos` (`wide: true` = landscape, spans two columns). Only the University of Pittsburgh photos are confirmed by location; keep other captions general unless the practice confirms where they were taken. Photos showing patients must be ones the patient agreed to.

