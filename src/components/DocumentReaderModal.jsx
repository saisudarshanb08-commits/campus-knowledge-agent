import { X, BookOpen, Tag } from 'lucide-react';

export default function DocumentReaderModal({ docTitle, chunks, onClose }) {
  if (!docTitle || !chunks || chunks.length === 0) return null;

  const category = chunks[0]?.category;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#191A23]/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-3xl max-h-[85vh] flex flex-col rounded-3xl bg-white border-[1.5px] border-[#191A23] shadow-[0_6px_0_#191A23] overflow-hidden">
        <div className="flex items-start justify-between px-6 py-5 border-b-[1.5px] border-[#191A23] bg-[#B9FF66]">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-[#191A23] text-[#B9FF66] mt-0.5">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#191A23]">{docTitle}</h2>
              <div className="flex flex-wrap items-center gap-2 mt-1.5">
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#191A23] bg-white border border-[#191A23] px-2.5 py-0.5 rounded-full">
                  <Tag className="w-3 h-3" />
                  {category}
                </span>
                <span className="text-xs font-semibold text-[#191A23]/80">
                  {chunks.length} {chunks.length === 1 ? 'section' : 'sections'}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full border-[1.5px] border-[#191A23] bg-white text-[#191A23] hover:bg-[#191A23] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
            aria-label="Close document reader"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4 bg-white">
          {chunks.map((chunk, idx) => (
            <div
              key={chunk.id}
              className="rounded-2xl border-[1.5px] border-[#191A23] bg-[#F3F3F3] p-5 shadow-[0_3px_0_#191A23]"
            >
              <div className="flex items-center gap-2.5 mb-2">
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-[#B9FF66] border border-[#191A23] text-xs font-bold text-[#191A23]">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <h3 className="text-base font-bold text-[#191A23]">{chunk.section}</h3>
              </div>
              <p className="text-sm text-[#191A23]/85 leading-relaxed whitespace-pre-line">
                {chunk.content}
              </p>
            </div>
          ))}
        </div>

        <div className="px-6 py-4 border-t-[1.5px] border-[#191A23] bg-[#F3F3F3] flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#191A23] hover:bg-[#B9FF66] hover:text-[#191A23] border-[1.5px] border-[#191A23] transition-colors cursor-pointer"
          >
            Close Reader
          </button>
        </div>
      </div>
    </div>
  );
}
