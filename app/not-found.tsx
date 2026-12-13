import Link from 'next/link';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-4 text-center">
        <p className="bg-linear-to-r from-sky-400 via-fuchsia-400 to-violet-400 bg-clip-text text-8xl font-extrabold text-transparent">404</p>
        <h1 className="mt-4 text-2xl font-bold text-white">This scene was cut</h1>
        <p className="mt-2 text-gray-400">
          The page you are looking for does not exist or has moved.
        </p>
        <div className="mt-8 flex gap-3">
          <Button asChild variant="brand">
            <Link href="/">Back home</Link>
          </Button>
          <Button asChild variant="glass">
            <Link href="/search">Search titles</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}
