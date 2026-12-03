# ADMIN-D8 Course mapping

Page spec: docs/build/2026-11-04-admin-workflow-map.md#D8

Build scope 2026-11-05 (D-L100, the designer asked for this page to be better): map step G13 built. Two panes, three views, levels Mandatory, Recommended, Not mapped, a draft with Save changes. Setup summary is gone; Coverage replaces its group table. Choosing a level in the selection bar applies at once, to the draft.

## Tasks
| Task | Entry | Steps | Finish | Landing |
|---|---|---|---|---|
| Differ by offering | By skill, one skill | Set a different level on two offerings, Save changes | Both levels kept | Same view |
| Unmapped | By skill or By course, a skill on a cohort's list | Read the level, leave it alone | Row reads Not mapped; the student can still submit | Same view |
| Many at once | By skill, a group row's checkbox | Choose a level in the selection bar, Save changes | Each selected offering has the level | Same view |
| Save from far down a long table | By skill or By course, scrolled past the header | Set a level, Save changes in the bar under the table | Saved; the page stays, the banner is in view | Same place |
| Which assigned skills have a course | Coverage, a figure | Click Assigned, In a course or In no course | The list has that many skills, chips name the group and the filter | By skill |

## Task test IDs
M1 M2 M3 M4 M5 M6 M7 M8 M9 M10 M11 M6b M6c M6d M8b M12 M12b M12c M13 M13b M14 M15 M16 M17 M18 M7b M19 M20 M21 M22 M23 M24 M25 M26 M27 M28 M29

## Course mapping figures band, 2026-12-02

Romit 2026-12-02 ("add a KPI band to ... the Course mapping screen"; Proposed, the figures are the design lead's). Position rule (DS ListPageTemplate, `list-page.tsx` 121-124, 580-586): under the page header, above the By skill | By course | Coverage switch (the views toolbar), the panes and their tables. Not inside a Set up skills step (D-L6), not in loading, error, empty or nothing-to-map states.

```
Course mapping                                                      [Save changes]
┌ Skills in no course  -> ┬ Skills mandatory in a course ┬ Offerings with no skills mapped ┐
│ 87                      │ 36                           │ 0                               │
│ of 176 skills that can  │                              │ of 18 current and upcoming      │
│ be mapped               │                              │                                 │
└─────────────────────────┴──────────────────────────────┴─────────────────────────────────┘
[By skill | By course | Coverage]
(panes unchanged)                                                      (seed values)
```

| Figure | Formula (`mappingFigures` in `lib/lab/mapping.ts`, rows from `skillReach` on saved levels, the URL `list` filter applied as By skill does) | Link | Tone |
|---|---|---|---|
| Skills in no course | configured skills with `courses === 0` (`isPlaced` on no offering) | By skill, `show=nocourse` (+ `list`, `incl`): the same rows | neutral [REQ CM-05] |
| Skills mandatory in a course | configured skills mandatory on at least one offering | none | neutral |
| Offerings with no skills mapped | current and upcoming offerings of the course kind shown (By course's default list) with `mapped === 0` | none (no such filter) | neutral |

- Saved levels only: a draft moves the right pane, not the band (as the left lists). Mapping is an expectation, never eligibility, so no amber.
- Rejected: skills not configured (the page's own note already says it), Recommended counts (a second level figure added little).
- Density: figures 1 of 3. The case still fails on "1 disabled" control: the header's Save changes at rest, which predates the band.
- Test: `admin/tests/lab/setup-figures.test.ts`.
