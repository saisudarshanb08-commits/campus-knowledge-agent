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
    const isShortHeading = /^#{1,3}\s+/.test(current) && current.split('\n').length === 1 && i + 1 < blocks.length;
    if (isShortHeading) {
      merged.push(`${current}\n${blocks[i + 1]}`);
      i += 1;
    } else {
      merged.push(current);
    }
  }

  const timestamp = Date.now();
  return merged.map((block, index) => {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-4">
      <div className="w-full max-w-2xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-indigo-100 text-indigo-600">
              <Upload className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Upload Campus Document</h2>
              <p className="text-xs text-slate-500">
                Auto-chunks paragraphs & headings into searchable policy sections
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Document Title
              </label>
              <input
                type="text"
                value={docTitle}
                onChange={(e) => setDocTitle(e.target.value)}
                placeholder="e.g., Bus Transport & Parking Circular"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 bg-white focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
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
            <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
              Upload .txt or .md File (Optional)
            </label>
            <label className="flex items-center justify-center gap-2.5 px-4 py-3 rounded-xl border-2 border-dashed border-slate-300 hover:border-indigo-400 hover:bg-indigo-50/40 transition-colors cursor-pointer text-sm text-slate-600">
              <FileText className="w-4 h-4 text-indigo-500" />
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
              <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                Or Paste Raw Notice Text
              </label>
              {previewCount > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                  <Sparkles className="w-3 h-3" />
                  Will split into {previewCount} {previewCount === 1 ? 'section' : 'sections'}
                </span>
              )}
            </div>
            <textarea
              rows={7}
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
              placeholder={`# Section Heading\nPaste policy paragraphs here separated by blank lines.\n\nEach paragraph or heading becomes a numbered searchable chunk.`}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none font-mono"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm font-medium text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-sm transition-colors cursor-pointer"
            >
              Add to Knowledge Base
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
