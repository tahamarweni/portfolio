import * as runtime from 'react/jsx-runtime'
import Link from 'next/link'
import type { ComponentProps, ReactNode } from 'react'
import { Callout } from './Callout'
import { CodeBlock } from './CodeBlock'
import { Figure } from './Figure'
import { Terminal } from './Terminal'
import { KillChain, Mitre } from './KillChain'
import { CVE, Embed, Steps, Video } from './Media'
import { Tabs, Tab } from './Tabs'
import DecryptedText from '@/components/reactbits/DecryptedText'
import GlitchText from '@/components/reactbits/GlitchText'
import { CheatSheet, Lab, Mistake, Objective, Solution } from './course/Course'
import { Quiz, Q } from './course/Quiz'
import { SeriesCredits } from '@/components/content/SeriesCredits'
import { getSeries } from '@/lib/content'
import { CentralizedVsDistributed } from './git/CentralizedVsDistributed'
import { CodeJourney } from './git/CodeJourney'
import { GitHashPlayground } from './git/GitHashPlayground'
import { ThreeAreasSandbox } from './git/ThreeAreasSandbox'
import { BranchPlayground } from './git/BranchPlayground'
import { ConflictResolver } from './git/ConflictResolver'
import { FetchPullSimulator } from './git/FetchPullSimulator'
import { GitignoreTester } from './git/GitignoreTester'
import { SpoofedCommitDemo } from './git/SpoofedCommitDemo'
import { RebaseTodoEditor } from './git/RebaseTodoEditor'
import { UndoMap } from './git/UndoMap'
import { SemverBumper } from './git/SemverBumper'
import { PrLifecycleStepper } from './git/PrLifecycleStepper'
import { WorkflowRunViewer } from './git/WorkflowRunViewer'
import { QuestFunnelChart } from './git/QuestFunnelChart'
import { MissionTerminal } from './lighthouse/MissionTerminal'
import { LinuxLayers } from './lighthouse/LinuxLayers'
import { SyscallTrace } from './lighthouse/SyscallTrace'
import { SchedulerTimeline } from './lighthouse/SchedulerTimeline'
import { ExpansionVisualizer } from './lighthouse/ExpansionVisualizer'
import { FileTree } from './lighthouse/FileTree'
import { InodeLinks } from './lighthouse/InodeLinks'
import { MatryoshkaPeeler } from './lighthouse/MatryoshkaPeeler'
import { StreamsDiagram } from './lighthouse/StreamsDiagram'
import { PipelineBuilder } from './lighthouse/PipelineBuilder'
import { ChmodCalculator } from './lighthouse/ChmodCalculator'
import { DirPermissionSim } from './lighthouse/DirPermissionSim'
import { ProcessTreeSignals } from './lighthouse/ProcessTreeSignals'
import { CronExplainer } from './lighthouse/CronExplainer'
import { ConnectionStepper } from './lighthouse/ConnectionStepper'
import { BruteForceChart } from './lighthouse/BruteForceChart'
import { IncidentHunt } from './lighthouse/IncidentHunt'
import { LoadTestChart } from './lighthouse/LoadTestChart'
import { ArchitectureDiagram } from './lighthouse/ArchitectureDiagram'

function A({ href = '', ...props }: ComponentProps<'a'>) {
  if (href.startsWith('/') || href.startsWith('#')) return <Link href={href} {...props} />
  return <a href={href} target="_blank" rel="noreferrer" {...props} />
}

function Table(props: ComponentProps<'table'>) {
  return <div className="not-prose-wrap my-8 overflow-x-auto rounded-md border border-line [&_table]:my-0"><table {...props} /></div>
}

/**
 * Every component usable inside .mdx files without importing it.
 * Add your own here — that is the extension point.
 */
export const mdxComponents = {
  a: A,
  pre: CodeBlock,
  img: Figure,
  table: Table,
  Callout,
  Terminal,
  KillChain,
  Mitre,
  Video,
  Embed,
  Steps,
  CVE,
  Tabs,
  Tab,
  Decrypt: ({ children }: { children: string }) => <DecryptedText text={children} animateOn="view" sequential speed={30} />,
  Glitch: ({ children }: { children: string }) => <GlitchText>{children}</GlitchText>,
  // course posts (Git Quest, Operation Lighthouse)
  Objective,
  Lab,
  Solution,
  Mistake,
  CheatSheet,
  Quiz,
  Q,
  TerminalReplay: Terminal,
  Credits: ({ series }: { series: string }) => { const s = getSeries(series); return s ? <SeriesCredits series={s} compact /> : null },
  CentralizedVsDistributed,
  CodeJourney,
  GitHashPlayground,
  ThreeAreasSandbox,
  BranchPlayground,
  ConflictResolver,
  FetchPullSimulator,
  GitignoreTester,
  SpoofedCommitDemo,
  RebaseTodoEditor,
  UndoMap,
  SemverBumper,
  PrLifecycleStepper,
  WorkflowRunViewer,
  QuestFunnelChart,
  MissionTerminal,
  LinuxLayers,
  SyscallTrace,
  SchedulerTimeline,
  ExpansionVisualizer,
  FileTree,
  InodeLinks,
  MatryoshkaPeeler,
  StreamsDiagram,
  PipelineBuilder,
  ChmodCalculator,
  DirPermissionSim,
  ProcessTreeSignals,
  CronExplainer,
  ConnectionStepper,
  BruteForceChart,
  IncidentHunt,
  LoadTestChart,
  ArchitectureDiagram,
}

type MdxModule = (props: { components?: Record<string, unknown> }) => ReactNode
const cache = new Map<string, MdxModule>()

/** Velite compiles each file to a function body; evaluate it once per document. */
function load(code: string): MdxModule {
  let fn = cache.get(code)
  if (!fn) {
    fn = new Function(code)({ ...runtime }).default as MdxModule
    cache.set(code, fn)
  }
  return fn
}

/** Server component: renders compiled MDX with the component map above (MDX output is hook-free). */
export function MDXContent({ code }: { code: string }) {
  return load(code)({ components: mdxComponents })
}
