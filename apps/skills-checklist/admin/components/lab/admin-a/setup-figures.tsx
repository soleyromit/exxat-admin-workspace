"use client"

/**
 * Figures bands for two setup pages (Romit 2026-12-02: "add a KPI band to the Skills list screen and the Course mapping screen"; Proposed, the figures are
 * the design lead's). Same DS KeyMetrics as the Evaluation methods band (`MethodFiguresBand`): flat, small, no header, one row, at most four cells.
 *
 * Position (DS ListPageTemplate, `src/components/templates/list-page.tsx` 121-124 and 580-586: header, then metrics, then the views toolbar, then the
 * table): directly under the page header and any result banner, above the tabs or view switch, the toolbar and the table. Never inside a tab.
 *
 * No figure repeats a number the page already prints (tab counts, a row's Students or Skills, the not configured note). A figure links only where a
 * list of the same length exists; the rest are plain values. Amber only on the one figure that asks for an action (students on no list).
 * Mapping is an expectation only [REQ CM-05], so every Course mapping figure is neutral.
 */
import * as React from "react"
import { KeyMetrics, type MetricItem } from "@exxatdesignux/ui/components/ui/key-metrics"
import { useLabHref } from "@/components/lab/lab-bar/page-context"
import { listFigures, programLists, skillLists, studentGroups } from "@/lib/lab/lists"
import { listFilter, mappingFigures, onSkillList, skillReach } from "@/lib/lab/mapping"
import { capitalize, skillListNoun, skillListsNoun, skillNounPlural } from "@/lib/lab/terms"
import { useV2State } from "@/lib/v2/react"
import { customGroupsStore } from "./use-admin-data"
import type { MappingModel } from "./mapping-frame"

const n = (v: number) => v.toLocaleString("en-US")

function Band({ label, metrics, attr }: { label: string; metrics: MetricItem[]; attr: string }) {
  return (
    <section aria-label={label} data-figure="kpis" data-region="figures" {...{ [attr]: "" }}>
      <KeyMetrics variant="flat" size="sm" showHeader={false} metrics={metrics} metricsSingleRow className="px-0 lg:px-0" />
    </section>
  )
}

/** Skill lists: students and student groups left out, lists on no one, active skills on no list. Rendered only once the program has a list. */
export function ListFiguresBand({ show = true }: { /** Always mounted, shown or not: a sibling that comes and goes before the tabs would move their ids at hydration. */ show?: boolean }) {
  const state = useV2State()
  const custom = customGroupsStore.use()
  const f = React.useMemo(() => listFigures(state, studentGroups(state, custom)), [state, custom])
  if (!show || skillLists(programLists(state)).length === 0) return null
  const list = skillListNoun()
  const metrics: MetricItem[] = [
    {
      id: "no-list",
      label: `Students on no ${list}`,
      value: n(f.noList),
      delta: "",
      trend: "neutral",
      description: `of ${n(f.students)} students`,
      trendPolarity: "lower_is_better",
      ...(f.noList > 0 ? { alert: "warning" as const } : {}),
    },
    {
      id: "groups-no-list",
      label: `Student groups on no ${list}`,
      value: n(f.groupsNoList),
      delta: "",
      trend: "neutral",
      description: `of ${n(f.groups)} groups`,
      // No link: Coverage shows these groups as "Not assigned" among every group, not a list of this length.
      trendPolarity: "informational",
    },
    { id: "unassigned-lists", label: `${capitalize(skillListsNoun())} not assigned`, value: n(f.unassignedLists), delta: "", trend: "neutral", trendPolarity: "lower_is_better" },
    {
      id: "skills-on-no-list",
      label: `Active ${skillNounPlural()} on no ${list}`,
      value: n(f.skillsOnNoList),
      delta: "",
      trend: "neutral",
      description: `of ${n(f.activeSkills)} active ${skillNounPlural()}`,
      trendPolarity: "informational",
    },
  ]
  return <Band label={`${capitalize(skillListsNoun())} at a glance`} metrics={metrics} attr="data-lists-figures" />
}

/**
 * Course mapping: skills in no course (links to By skill, In no course: the same rows), skills mandatory somewhere, offerings with nothing mapped.
 * Reads saved levels, so a draft moves only the right pane, and the list filter in the URL, as By skill does.
 */
export function MappingFiguresBand({ m, show = true }: { m: MappingModel; /** Always mounted, shown or not (stable ids for the siblings after it). */ show?: boolean }) {
  const to = useLabHref()
  const listId = m.query.get("list")
  const onList = React.useMemo(() => listFilter(m.lists, listId), [m.lists, listId])
  const f = React.useMemo(
    () => mappingFigures(onSkillList(skillReach(m.state, m.saved, "", m.lists, m.didactic), onList), m.savedOfferings, m.didactic),
    [m.state, m.saved, m.lists, m.didactic, onList, m.savedOfferings],
  )
  const nouns = skillNounPlural()
  const metrics: MetricItem[] = [
    {
      id: "in-no-course",
      label: `${capitalize(nouns)} in no course`,
      value: n(f.inNoCourse),
      delta: "",
      trend: "neutral",
      description: `of ${n(f.usable)} ${nouns} that can be mapped`,
      href: to("admin/course-mapping", { by: "skill", show: "nocourse", list: onList?.id, incl: m.didactic ? "didactic" : undefined }),
      trendPolarity: "informational",
    },
    { id: "mandatory", label: `${capitalize(nouns)} mandatory in a course`, value: n(f.mandatorySomewhere), delta: "", trend: "neutral", trendPolarity: "informational" },
    {
      id: "offerings-empty",
      label: `Offerings with no ${nouns} mapped`,
      value: n(f.offeringsEmpty),
      delta: "",
      trend: "neutral",
      description: `of ${n(f.offerings)} current and upcoming`,
      trendPolarity: "informational",
    },
  ]
  if (!show) return null
  return <Band label="Course mapping at a glance" metrics={metrics} attr="data-mapping-figures" />
}
