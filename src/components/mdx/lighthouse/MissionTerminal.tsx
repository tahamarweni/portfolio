import { Terminal } from '@/components/mdx/Terminal'
import { firstMinute } from '@/lib/course/lighthouse/mission'

/** What a participant saw at minute one: the kit's login banner, welcome.txt and `mission` (with a fake flag). */
export function MissionTerminal() {
  return <Terminal title="agent@lighthouse" code={firstMinute()} speed="22" />
}
