import type { Metadata } from 'next'
import { seo } from '@/lib/seo'
import { Container } from '@/components/ui/primitives'
import { PageHeader } from '@/components/content/PageHeader'
import { ProjectsSplit, type BuildCard } from '@/components/projects/ProjectsSplit'
import { opId } from '@/components/projects/parts'
import { milestones, projects } from '@/lib/site'
import { projectWriting } from '@/lib/content'
import { projectField } from '@/lib/wordfield'

export const metadata: Metadata = { title: 'Projects', description: 'Milestones and findings on one side, builds and open source on the other: client pentests, research, red and purple team infrastructure, detection-as-code, AI security and malware analysis.', ...seo('/projects') }

/** two sides: the record (findings, research, rankings) and the workshop (what I built) */
export default function ProjectsPage() {
  const builds: BuildCard[] = projects.filter((p) => !p.milestone).map((p) => {
    const { parts, related } = projectWriting(p)
    return {
      slug: p.slug, op: opId(p), name: p.name, codename: p.codename, summary: p.summary, stack: p.stack,
      status: p.status, stance: p.stance, period: p.period, image: p.image, cover: p.cover, repo: p.repo, reads: parts.length + related.length,
    }
  })
  return (
    <main>
      <PageHeader index="03" kicker="selected work" title="Projects." field={projectField()}>
        What I found on one side, what I built and shared on the other. Open any of them for the whole story.
      </PageHeader>
      <Container className="py-16 md:py-20">
        <ProjectsSplit milestones={milestones} builds={builds} />
      </Container>
    </main>
  )
}
