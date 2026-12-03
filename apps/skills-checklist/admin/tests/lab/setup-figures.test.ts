import { describe, expect, it } from "vitest"
import { createGeneratedSeed } from "@/lib/v2/seed"
import { labState } from "@/lib/lab/reviewer"
import { listFigures, listHasAssignment, programLists, skillLists, studentGroups, studentsWithNoList } from "@/lib/lab/lists"
import { filterOfferings, mappingFigures, offeringRows, savedOverlay, skillReach } from "@/lib/lab/mapping"

// Contracts ADMIN-D6 and ADMIN-D8, "figures band, 2026-12-02": each figure is the length of the list it names, from the single sources.
const s = labState(createGeneratedSeed())

describe("skill lists figures", () => {
  const f = listFigures(s)
  it("students on no list is the shared reading (Reports, Coverage)", () => {
    expect(f.noList).toBe(studentsWithNoList(s).length)
    expect(f.students).toBe(s.people.filter((p) => p.kind === "student").length)
  })
  it("student groups on no list are Coverage's Not assigned groups", () => {
    expect(f.groups).toBe(studentGroups(s).length)
    expect(f.groupsNoList).toBeGreaterThan(0)
    expect(f.groupsNoList).toBeLessThan(f.groups)
  })
  it("lists not assigned are the table's Not assigned rows", () => {
    expect(f.unassignedLists).toBe(skillLists(programLists(s)).filter((l) => !listHasAssignment(l)).length)
  })
  it("active skills on no list exclude inactive skills (D-X14)", () => {
    expect(f.skillsOnNoList).toBeLessThanOrEqual(f.activeSkills)
    expect(f.activeSkills).toBe(s.skills.filter((k) => k.active !== false).length)
  })
})

describe("course mapping figures", () => {
  const rows = skillReach(s, savedOverlay(s), "", programLists(s))
  const offerings = offeringRows(s)
  const f = mappingFigures(rows, offerings)
  it("in no course is By skill's In no course with no other filter", () => {
    expect(f.inNoCourse).toBe(rows.filter((r) => r.configured && r.courses === 0).length)
    expect(f.mandatorySomewhere).toBeLessThanOrEqual(f.usable - f.inNoCourse)
  })
  it("offerings are By course's default list (current and upcoming, clinical)", () => {
    expect(f.offerings).toBe(filterOfferings(offerings, { q: "", term: "", cohort: "", year: "", upcoming: true }).length)
    expect(f.offeringsEmpty).toBeLessThanOrEqual(f.offerings)
  })
})
