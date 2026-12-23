import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="field gutter grid min-h-svh content-center">
      <h1 className="narrow text-5xl leading-none font-bold">
        This page doesn’t exist.
      </h1>
      <p className="mt-6 text-lg">
        The site was rebuilt, and older pages are gone.{' '}
        <Link href="/" className="font-semibold underline underline-offset-4">
          Go to the home page
        </Link>
      </p>
    </main>
  );
}
