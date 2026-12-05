import { useState } from 'react';
import { X, Upload, FileText, Sparkles } from 'lucide-react';
import { CATEGORIES } from '../data/initialDocs';

function splitIntoChunks(rawText, docTitle, category) {
  const cleaned = rawText.replace(/\r\n/g, '\n').trim();
  if (!cleaned) return [];

  // Split by blank lines or markdown headings
  const blocks = cleaned
    .split(/\n\s*\n|(?=^#{1,3}\s+)/m)
    .map((b) => b.trim())
    .filter((b) => b.length > 0);

  // Merge tiny heading-only blocks with the following paragraph if needed
  const merged = [];
  for (let i = 0; i < blocks.length; i++) {
    const current = blocks[i];
    const isShortHeading =
      /^#{1,3}\s+/.test(current) && current.split('\n').length === 1 && i + 1 < blocks.length;
    if (isShortHeading) {
      merged.push(`${current}\n${blocks[i + 1]}`);
      i += 1;
    } else {
      merged.push(current);
    }
  }

  const timestamp = Date.now();
  return merged.map((block, index) => {
    const lines = block
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    let sectionTitle = `Section ${index + 1}`;
    let content = block;

    if (lines.length > 1 && /^#{1,3}\s+/.test(lines[0])) {
      const headingText = lines[0].replace(/^#{1,3}\s+/, '').trim();
      sectionTitle = `Section ${index + 1}: ${headingText}`;
      content = lines.slice(1).join(' ');
    } else if (/^#{1,3}\s+/.test(block)) {
      content = block.replace(/^#{1,3}\s+/, '').trim();
    } else {
      content = lines.join(' ');
    }

    return {
      id: `custom-${timestamp}-${index + 1}`,
      docTitle: docTitle.trim(),
      category,
      section: sectionTitle,
      content,
    };
  });
}

export default function UploadModal({ isOpen, onClose, onAddChunks }) {
  const [docTitle, setDocTitle] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [rawText, setRawText] = useState('');
  const [fileName, setFileName] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!/\.(txt|md)$/i.test(file.name)) {
      setError('Please upload a .txt or .md file.');
      return;
    }

    setError('');
    setFileName(file.name);
    if (!docTitle.trim()) {
      setDocTitle(file.name.replace(/\.(txt|md)$/i, '').replace(/[-_]/g, ' '));
    }

    const reader = new FileReader();
    reader.onload = (ev) => {
      setRawText(String(ev.target?.result || ''));
    };
    reader.readAsText(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!docTitle.trim()) {
      setError('Please enter a Document Title.');
      return;
    }
    if (!rawText.trim()) {
      setError('Please upload a file or paste notice text.');
      return;
    }

    const newChunks = splitIntoChunks(rawText, docTitle, category);
    if (newChunks.length === 0) {
      setError('Could not extract any text chunks from the provided input.');
      return;
    }

    onAddChunks(newChunks);
    setDocTitle('');
    setCategory(CATEGORIES[0]);
    setRawText('');
    setFileName('');
    setError('');
    onClose();
  };

  const previewCount = rawText.trim()
    ? splitIntoChunks(rawText, docTitle || 'Untitled', category).length
    : 0;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#191A23]/60 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl rounded-3xl bg-white border-[1.5px] border-[#191A23] shadow-[0_6px_0_#191A23] overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b-[1.5px] border-[#191A23] bg-[#F3F3F3]">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-[#B9FF66] border-[1.5px] border-[#191A23] text-[#191A23]">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#191A23]">Upload Campus Document</h2>
              <p className="text-xs text-[#191A23]/70">
                Auto-chunks paragraphs & headings into searchable policy sections
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full border-[1.5px] border-[#191A23] bg-white text-[#191A23] hover:bg-[#B9FF66] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3.5 rounded-2xl bg-[#191A23] text-[#B9FF66] border-[1.5px] border-[#191A23] text-sm font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#191A23] mb-1.5">
                Document Title
              </label>
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g., Bus Transport & Parking Circular"
                className="w-full rounded-xl border-[1.5px] border-[#191A23] bg-[#F3F3F3] px-3.5 py-2.5 text-sm text-[#191A23] placeholder:text-[#191A23]/45 focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#191A23] mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border-[1.5px] border-[#191A23] bg-[#F3F3F3] px-3.5 py-2.5 text-sm font-medium text-[#191A23] focus:bg-white focus:outline-none cursor-pointer"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#191A23] mb-1.5">
              Upload .txt or .md File (Optional)
            </label>
            <label className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-2xl border-[1.5px] border-dashed border-[#191A23] bg-[#F3F3F3] hover:bg-[#B9FF66]/40 transition-colors cursor-pointer text-sm font-medium text-[#191A23]">
              <FileText className="w-4 h-4 text-[#191A23]" />
              <span>{fileName ? `Loaded: ${fileName}` : 'Choose a .txt or .md notice file'}</span>
              <input
                type="file"
                accept=".txt,.md"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-[#191A23]">
                Or Paste Raw Notice Text
              </label>
              {previewCount > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-[#191A23] bg-[#B9FF66] border border-[#191A23] px-2.5 py-0.5 rounded-full">
                  <Sparkles className="w-3 h-3" />
                  Will split into {previewCount} {previewCount === 1 ? 'section' : 'sections'}
                </span>
              )}
            </div>
            <textarea
              rows={6}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={`# Section Heading\nPaste policy paragraphs here separated by blank lines.\n\nEach paragraph or heading becomes a numbered searchable chunk.`}
              className="w-full rounded-2xl border-[1.5px] border-[#191A23] bg-[#F3F3F3] px-3.5 py-2.5 text-sm text-[#191A23] placeholder:text-[#191A23]/45 focus:bg-white focus:outline-none font-mono"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl text-sm font-semibold text-[#191A23] bg-white border-[1.5px] border-[#191A23] hover:bg-[#F3F3F3] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-sm font-semibold text-white bg-[#191A23] border-[1.5px] border-[#191A23] hover:bg-[#B9FF66] hover:text-[#191A23] transition-colors cursor-pointer"
            >
              Add to Knowledge Base
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
