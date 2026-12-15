import Link from 'next/link'

export default function NotFound() {
  return (
    <main className="grid min-h-svh place-items-center px-6 text-center">
      <div>
        <div className="label">404</div>
        <h1 className="display mt-6 text-5xl text-paper md:text-8xl">Page not found.</h1>
        <p className="mt-6 text-mute">Try searching for the title or browse the archive.</p>
        <nav className="mt-8 flex flex-wrap justify-center gap-6">
          <Link className="py-3 underline underline-offset-4" href="/">Back home</Link>
          <Link className="py-3 underline underline-offset-4" href="/tags">Browse topics</Link>
        </nav>
      </div>
    </main>
  )
}
