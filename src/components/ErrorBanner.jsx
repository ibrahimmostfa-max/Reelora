import { AlertTriangle, KeyRound, RefreshCw } from 'lucide-react';

export default function ErrorBanner({ error, onRetry, className = '' }) {
  if (!error) return null;

  const isMissingKey = Boolean(error.isMissingKey);
  const message =
    typeof error === 'string'
      ? error
      : error.message || 'Something went wrong while fetching data.';

  return (
    <div
      role="alert"
      className={`rounded-2xl border border-rose-200 bg-rose-50/90 p-5 text-slate-900 shadow-sm dark:border-rose-500/30 dark:bg-rose-950/35 dark:text-[#F8FAFC] ${className}`}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-100 text-rose-600 dark:bg-rose-500/20 dark:text-rose-400">
            {isMissingKey ? (
              <KeyRound className="h-5 w-5" />
            ) : (
              <AlertTriangle className="h-5 w-5" />
            )}
          </div>
          <div className="space-y-1">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F8FAFC]">
              {isMissingKey
                ? 'TMDB API Key Required'
                : 'Unable to Load Content'}
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">{message}</p>
            {isMissingKey && (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Copy{' '}
                <code className="rounded border border-rose-200 bg-white px-1.5 py-0.5 text-rose-700 dark:border-rose-500/30 dark:bg-[#111827] dark:text-rose-300">
                  .env.example
                </code>{' '}
                to{' '}
                <code className="rounded border border-rose-200 bg-white px-1.5 py-0.5 text-rose-700 dark:border-rose-500/30 dark:bg-[#111827] dark:text-rose-300">
                  .env
                </code>{' '}
                and set{' '}
                <code className="rounded border border-rose-200 bg-white px-1.5 py-0.5 text-rose-700 dark:border-rose-500/30 dark:bg-[#111827] dark:text-rose-300">
                  VITE_TMDB_API_KEY
                </code>
                .
              </p>
            )}
          </div>
        </div>

        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-800 shadow-sm transition hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:border-slate-700 dark:bg-[#111827] dark:text-slate-100 dark:hover:bg-slate-800 dark:focus:ring-indigo-400"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
