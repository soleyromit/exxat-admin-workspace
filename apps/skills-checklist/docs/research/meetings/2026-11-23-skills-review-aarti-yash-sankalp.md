---
type: meeting
date: 2026-11-23
product: skills-checklist
participants: [Aarti Vaishnav, Yash Shah, Sankalp Panda, Vishakha Bhave, Kunal Vaishnav, Romit Soley]
source: granola
granola_id: d363673c-66c5-4426-9b40-481e9f30092b
---

# Skills Tracking Review — Aarti, Yash, Sankalp — 2026-11-23

**Date:** 2026-11-23 9:00 AM EDT
**Participants:** Aarti Vaishnav (PM), Yash Shah (Eng), Sankalp Panda (Eng), Vishakha Bhave (PM/Design), Kunal Vaishnav (Eng), Romit Soley (Design, recorder)
**Topic:** Sankalp demoed skills checklist prototype design. Full review of admin setup, skill lists, cohort assignment, evaluation methods, course/competency mapping, student workflow, and reports. Second product design review meeting (first was 2026-09-23 with Sankalp only).

---

## Summary

Sankalp walked the group through his updated skills checklist prototype built in Claude. Major decisions made on cohort assignment model, skill list architecture, category/tag UX, evaluation method ownership, student submission workflow, and reporting. Several prior assumptions were revised — most notably the "all students" concept was rejected in favor of explicit cohort selection. Aarti confirmed evaluation method must be owned by the module (not FaaS), though additional metadata fields may use FaaS. Vishakha was out this week — Sankalp to review with her early next week.

---

## Decisions table

| # | Decision | Revises | Product | Applies to |
|---|---|---|---|---|
| D17 | **Kill "all students" concept.** Skill lists must require explicit cohort selection. No implicit "applies to all future cohorts" setting. Provide "select all current cohorts" shortcut but cohorts must always be named explicitly. | Previously assumed "all students" was acceptable | skills-checklist | Admin config |
| D18 | **Default skill list.** Add option to mark one list as "default" — it auto-assigns to any newly created cohort. This replaces the "all students" need without hidden global scope. | New | skills-checklist | Admin config |
| D19 | **Show warning when a cohort has no skills assigned.** Surface indicator (message/badge) so admins know which cohorts have no skill list attached. | New | skills-checklist | Admin setup |
| D20 | **Category vs. skill visual differentiation in grid.** Currently looks the same; must add indentation, color coding, different checkbox/icon alignment to make hierarchy legible. | New | skills-checklist | Admin UI |
| D21 | **Status terminology: "Not started" not "Not met" for zero-completion skills.** Not met implies the student tried and failed. Zero evaluations = not started. | Revises earlier naming | skills-checklist | Reports |
| D22 | **Skills attainment as third view in competency report.** When competency → skill mapping exists: show "5 of 8 skills met for Domain 1" alongside existing didactic/experiential scores. Cannot merge numerically — separate view only. Only display when mapping exists. | New | skills-checklist | Reports |
| D23 | **Evaluation method core = owned by module, not FaaS.** The evaluation type (sign-off, levels, checklist, rated), completion thresholds, and logic are owned by skills module. Additional metadata fields per evaluation (date performed, unit, credentials) may use FaaS or be built in module — technical decision for Akshat/Ankita + Sankalp. | Revises T_SC_11 assumption | skills-checklist | Admin config / Tech |
| D24 | **Preceptor-initiated bulk checkoff = Phase 2.** Most common: student initiates. Second: faculty signs off (Phase 1 — admin shares dashboard, faculty can check off). Preceptor checking off without student request = Phase 2 (<5% of cases). | Confirms earlier deferral | skills-checklist | Phase 2 |
| D25 | **Competency mapping = optional, can defer.** Course mapping is required; competency mapping is optional. Schools that don't map competencies simply won't see the third view. | New | skills-checklist | Admin setup |
| D26 | **Skills module stays separate (not inside LAM).** Debated putting skills inside learning activities. Decision: keep module separate, same as competencies. | Confirms earlier decision | skills-checklist | Architecture |
| D27 | **Master list concept: backend only, never shown to users.** Technically maintain a master list of unique skills for cross-cohort reporting, but this concept is never exposed to admins. Too confusing. | Revises earlier proposal | skills-checklist | Backend |
| D28 | **Report landing page = reports, not setup.** When a school has data, the module should land on the reports dashboard. Zero-state lands on setup. | New | skills-checklist | Navigation |
| D29 | **Student can add preceptor inline when sending skills.** If the preceptor is not already assigned, the student can add one in the send flow — same pattern as today's preceptor add flow. Faculty dropdown is from assigned placement faculty only. | New | skills-checklist | Student workflow |
| D30 | **Skills can appear as program requirement.** Skills assigned to a cohort can optionally surface in the student's program requirements section — same pattern as timesheet/patient log requirements. FYI view only. | New | skills-checklist | Student / Program requirements |

---

## Open / follow-up items

| # | Item | Owner | Deadline |
|---|---|---|---|
| OI-1 | FaaS vs. own implementation for evaluation metadata fields — discuss with Akshat and Ankita | Sankalp | Early Dec 2026 |
| OI-2 | Review prototype with Vishakha (was out this week) | Sankalp | Week of Nov 30 |
| OI-3 | Romit to review Romit's skills design work in Wednesday session (10am–noon) | Aarti + Romit | 2026-11-26 |
| OI-4 | Sankalp visit to Baroda confirmed: Dec 15 | Sankalp | 2026-12-15 |

---

## Quotes worth keeping

- Aarti on "all students": "All student concept you're not going to be able to do. That will remove this."
- Aarti on master list: "The master list concept is very difficult for them to understand."
- Aarti on evaluation method: "Evaluation method has to be done in a way that allows you to save which type of evaluation assessment is going to happen."
- Aarti on simple approach: "Wherever we don't have the right information today, let's keep it simple."
- Sankalp on most common case: "In most scenarios they follow the same format."
- Aarti on evaluation: "That is the most important. Yeah, because mapping to courses is easy. Mapping to competencies, we can defer it for a little bit."
