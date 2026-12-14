import Link from 'next/link'
import { BackgroundFx } from '@/components/content/BackgroundFx'

export default function NotFound() {
  return (
    <main className="relative isolate flex min-h-[100svh] items-center justify-center overflow-hidden px-6">
      <BackgroundFx kind="glyphs" />
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle,var(--color-ink)_20%,transparent_70%)]" />
      <div className="text-center">
        <div className="label">HTTP/1.1 404 Not Found</div>
        <h1 className="display mt-6 text-7xl text-paper md:text-9xl">Host unreachable.</h1>
        <p className="mx-auto mt-6 max-w-md font-mono text-sm text-mute">
          <span className="text-signal">nmap</span>: 1 IP address (0 hosts up) scanned. This path doesn&apos;t exist, or it was never here.
        </p>
        <Link href="/" className="mt-10 inline-block rounded-sm border border-mint/50 bg-mint/10 px-5 py-3 font-mono text-sm text-paper transition hover:bg-mint hover:text-ink">
          cd ~
        </Link>
      </div>
    </main>
  )
}
