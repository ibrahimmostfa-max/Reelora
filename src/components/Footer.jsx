import { Link } from 'react-router-dom';
import { Clapperboard, ExternalLink } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white transition-colors duration-200 dark:border-slate-800 dark:bg-[#111827]">
      <div className="mx-auto flex max-w-7xl flex-col gap-8 px-4 py-10 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="space-y-2">
          <Link to="/" className="inline-flex items-center gap-2 text-slate-900 dark:text-[#F8FAFC]">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-600 to-indigo-500 text-white shadow-sm shadow-indigo-600/20 dark:from-indigo-500 dark:to-indigo-600">
              <Clapperboard className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-extrabold tracking-tight text-slate-900 dark:text-[#F8FAFC]">
              Reel<span className="text-indigo-600 dark:text-indigo-400">ora</span>
            </span>
          </Link>
          <p className="max-w-md text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            This product uses the TMDB API but is not endorsed or certified by
            TMDB. Movie metadata, posters, and trailers are provided by The
            Movie Database.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-sm text-slate-600 dark:text-slate-400">
          <Link to="/movies" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
            Movies
          </Link>
          <Link to="/tv" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
            TV Shows
          </Link>
          <Link to="/search" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
            Search
          </Link>
          <Link to="/watchlist" className="transition hover:text-indigo-600 dark:hover:text-indigo-400">
            Watchlist
          </Link>
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold tracking-wide text-emerald-700 transition hover:bg-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300 dark:hover:bg-emerald-500/20"
          >
            <span>Powered by TMDB</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </footer>
  );
}
