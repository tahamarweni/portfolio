/** The undo map of Git session 2 (slide 20): a situation → the least dangerous command that fixes it. */

export type Danger = 'safe' | 'careful' | 'destructive'
export type Area = 'working directory' | 'staging area' | 'branch' | 'remote'
export type Answer = {
  id: string
  situation: string
  commands: string[]
  rewrites: boolean        // does it change commits that already exist (new hashes / commits leave the branch)?
  pushedOk: boolean        // safe to do on commits others already have?
  danger: Danger
  touches: Area[]
  why: string
}

export const UNDO: Answer[] = [
  { id: 'edit', situation: 'I edited a file and want the committed version back', commands: ['git restore <file>'],
    rewrites: false, pushedOk: true, danger: 'careful', touches: ['working directory'],
    why: 'Copies the file from the staging area over your copy. History is untouched, but your uncommitted edits are gone for good: Git never saw them.' },
  { id: 'staged', situation: 'I staged a file by mistake', commands: ['git restore --staged <file>'],
    rewrites: false, pushedOk: true, danger: 'safe', touches: ['staging area'],
    why: 'Takes the file out of the next commit. Your edits stay in the working directory.' },
  { id: 'msg', situation: "Typo in my last commit's message (not pushed)", commands: ['git commit --amend -m "the right message"'],
    rewrites: true, pushedOk: false, danger: 'safe', touches: ['branch'],
    why: 'Replaces the last commit with a new one (new hash). Fine while nobody else has it; once pushed, it needs a force push.' },
  { id: 'keep', situation: 'Undo my last commit but keep the changes (not pushed)', commands: ['git reset --soft HEAD~1', 'git reset HEAD~1        # --mixed, the default'],
    rewrites: true, pushedOk: false, danger: 'safe', touches: ['branch', 'staging area'],
    why: '--soft moves the branch back and leaves the changes staged. --mixed also unstages them. Nothing in your files is lost.' },
  { id: 'wrong-branch', situation: 'I committed on main instead of a feature branch (not pushed)', commands: ['git branch feature/x', 'git reset --hard HEAD~1', 'git switch feature/x'],
    rewrites: true, pushedOk: false, danger: 'careful', touches: ['branch', 'working directory'],
    why: 'The new label keeps the commit, then main moves back one commit. The commit was never lost: it is on feature/x. Check that `git status` is clean before --hard.' },
  { id: 'pushed', situation: 'I pushed a bad commit', commands: ['git revert <hash>', 'git push'],
    rewrites: false, pushedOk: true, danger: 'safe', touches: ['branch', 'working directory', 'remote'],
    why: "Adds a NEW commit that undoes the old one. Nobody's history changes, so it's the only undo that is always safe after pushing." },
  { id: 'merge', situation: 'I merged the whole experimental branch instead of one fix', commands: ['git reset --hard HEAD~1     # not pushed yet', 'git revert -m 1 <merge>     # already pushed'],
    rewrites: true, pushedOk: false, danger: 'careful', touches: ['branch', 'working directory'],
    why: 'Before pushing, move main back to its first parent: the merge commit leaves the branch. After pushing, revert the merge instead (`-m 1` keeps the main side).' },
  { id: 'trash', situation: 'Throw away my last commit and all its changes', commands: ['git reset --hard HEAD~1'],
    rewrites: true, pushedOk: false, danger: 'destructive', touches: ['branch', 'staging area', 'working directory'],
    why: 'Moves the branch back and overwrites the staging area and your files. Uncommitted edits are lost forever; the commit itself survives for a while in the reflog.' },
  { id: 'lost', situation: 'I lost a commit after reset --hard (or a rebase)', commands: ['git reflog', 'git branch rescue <hash>'],
    rewrites: false, pushedOk: true, danger: 'safe', touches: ['branch'],
    why: 'The reflog lists every position HEAD had. A commit no branch points to stays listed for 30 days by default. Find the line before the accident and put a branch on it.' },
  { id: 'rebase', situation: 'My rebase went wrong halfway', commands: ['git rebase --abort'],
    rewrites: false, pushedOk: true, danger: 'safe', touches: ['branch', 'working directory'],
    why: 'Puts the branch back exactly where it was before `git rebase` started. Already finished? `git reset --hard ORIG_HEAD`, or the reflog.' },
]
