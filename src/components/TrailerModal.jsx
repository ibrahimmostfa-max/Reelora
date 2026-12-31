import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function TrailerModal({ isOpen, onClose, video }) {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !video?.key) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={video.name || 'Official Trailer'}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/75 p-2 backdrop-blur-sm dark:bg-black/80 sm:p-4"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:bg-[#111827]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3 dark:border-slate-800 sm:px-5 sm:py-3.5">
          <h3 className="line-clamp-1 text-sm font-semibold text-slate-900 dark:text-[#F8FAFC] sm:text-base">
            {video.name || 'Official Trailer'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close trailer modal"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white dark:focus:ring-indigo-400"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Classic 16:9 padding box + absolute inset-0 iframe so mobile browsers fill 100% of the frame */}
        <div className="relative w-full overflow-hidden bg-black pt-[56.25%]">
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${video.key}?autoplay=1&rel=0&playsinline=1`}
            title={video.name || 'YouTube trailer'}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 block h-full w-full border-0"
          />
        </div>
      </div>
    </div>
  );
}
