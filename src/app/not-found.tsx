import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center px-6">
      <h1 className="type-page">Page not found</h1>
      <Link href="/en" className="mt-6 text-[0.68rem] uppercase tracking-[0.18em]">
        Home
      </Link>
    </main>
  );
}
