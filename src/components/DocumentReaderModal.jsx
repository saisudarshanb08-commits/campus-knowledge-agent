import { X, BookOpen, Tag } from 'lucide-react';

export default function DocumentReaderModal({ docTitle, chunks, onClose }) {
  if (!docTitle || !chunks || chunks.length === 0) return null;

  const category = chunks[0]?.category;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-start justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/80">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-indigo-100 text-indigo-600 mt-0.5">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">{docTitle}</h2>
              <div className="flex items-center gap-2 mt-1">
                <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                  <Tag className="w-3 h-3" />
                  {category}
                </span>
                <span className="text-xs text-slate-500">
                  {chunks.length} {chunks.length === 1 ? 'section' : 'sections'}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close document reader"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {chunks.map((chunk) => (
            <div
              key={chunk.id}
              className="rounded-xl border border-slate-200 bg-slate-50/50 p-4"
            >
              <h3 className="text-sm font-semibold text-slate-800 mb-1.5">{chunk.section}</h3>
              <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-line">
                {chunk.content}
              </p>
            </div>
          ))}
        </div>

        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            Close Reader
          </button>
        </div>
      </div>
    </div>
  );
}
