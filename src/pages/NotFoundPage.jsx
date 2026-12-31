import { Link } from 'react-router-dom';
import { Clapperboard, Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex min-h-[65vh] max-w-xl flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-500/15 dark:text-indigo-400">
        <Clapperboard className="h-8 w-8" />
      </div>
      <h1 className="mt-5 font-display text-4xl font-extrabold text-slate-900 dark:text-[#F8FAFC]">
        404
      </h1>
      <p className="mt-2 text-base text-slate-500 dark:text-slate-400">
        The page you&apos;re looking for doesn&apos;t exist on Reelora or may
        have moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:bg-indigo-500 dark:hover:bg-indigo-400 dark:focus:ring-indigo-400"
      >
        <Home className="h-4 w-4" />
        Back to Home
      </Link>
    </div>
  );
}
