import Link from "next/link";
import { buttonClass } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 text-center">
      <p className="text-5xl font-semibold text-brand">404</p>
      <h1 className="mt-3 text-xl font-semibold">Page not found</h1>
      <p className="mt-1 text-slate-600">The page you're looking for doesn't exist or was moved.</p>
      <Link href="/dashboard" className={`${buttonClass()} mt-6`}>
        Go to dashboard
      </Link>
    </main>
  );
}
