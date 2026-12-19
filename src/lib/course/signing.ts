/**
 * What GitHub shows for a commit, depending on the name/email typed into it and on its signature.
 * The author name and email are plain text in the commit (part 01): Git checks nothing. GitHub links the email
 * to an account (avatar, profile) and, if the commit is signed, verifies the signature. Reason names are the
 * values of `verification.reason` in GitHub's REST API (docs.github.com/en/rest/commits/commits).
 */

export type Account = { login: string; emails: { email: string; verified: boolean }[] }
// a tiny world: you (agent) and one famous account
export const ACCOUNTS: Account[] = [
  { login: 'agent', emails: [{ email: 'agent@example.com', verified: true }, { email: 'agent@old-school.example', verified: false }] },
  { login: 'torvalds', emails: [{ email: 'torvalds@linux-foundation.org', verified: true }] },
]
export const KEY_OWNER = 'agent' // the SSH key on this laptop is agent's

export type Input = { name: string; email: string; signed: boolean; keyIsSigningKey: boolean }
export type Shown = {
  account: string | null           // whose avatar GitHub shows
  badge: 'none' | 'Verified' | 'Unverified'
  reason: string | null            // GitHub's verification.reason, when the docs define one for this case
  why: string
}

export function owner(email: string): { account: Account; verified: boolean } | null {
  const e = email.trim().toLowerCase()
  for (const a of ACCOUNTS) for (const x of a.emails) if (x.email === e) return { account: a, verified: x.verified }
  return null
}

export function show(i: Input): Shown {
  const o = owner(i.email)
  const account = o?.account.login ?? null
  if (!i.signed) {
    return { account, badge: 'none', reason: 'unsigned', why: account
      ? `GitHub links the email to @${account} and shows that avatar. Nothing was checked: the commit carries no signature.`
      : 'The email belongs to no account: GitHub shows the name as plain text. Nothing was checked.' }
  }
  if (!i.keyIsSigningKey) return { account, badge: 'Unverified', reason: 'unknown_key', why: 'The key that made the signature has not been registered with any user\'s account as a signing key. Adding it for authentication only is not enough.' }
  if (!o) return { account, badge: 'Unverified', reason: 'no_user', why: 'No user is associated with this committer email.' }
  if (!o.verified) return { account, badge: 'Unverified', reason: 'unverified_email', why: `The email belongs to @${account}, but it is not verified on that account.` }
  if (o.account.login !== KEY_OWNER) return { account, badge: 'Unverified', reason: null, why: `The signature is valid, but it was made with @${KEY_OWNER}'s key, and the email claims @${account}. GitHub refuses to vouch for it.` }
  return { account, badge: 'Verified', reason: 'valid', why: 'Signed with a key registered as a signing key on @agent, and the email is a verified email of @agent.' }
}

/** the command that would produce this commit */
export function command(i: Input, msg = 'fix: harmless typo'): string {
  const q = (s: string) => `"${s.replace(/(["\\$`])/g, '\\$1')}"`
  return `git -c user.name=${q(i.name)} -c user.email=${q(i.email)} commit${i.signed ? ' -S' : ''} -m ${q(msg)}`
}
