import { useState, useEffect, useMemo } from 'react';
import {
  GraduationCap,
  Search,
  Upload,
  RotateCcw,
  Globe,
  ShieldCheck,
  Sparkles,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Quote,
  Compass,
  MessageSquarePlus,
  Info,
  ChevronRight,
  Loader2,
} from 'lucide-react';
import {
  CATEGORIES,
  loadDocsFromStorage,
  saveDocsToStorage,
  resetDefaultDocs,
} from './data/initialDocs';
import { retrieveChunks, extractKeywords } from './utils/retriever';
import { askCampusAgent } from './services/geminiService';
import UploadModal from './components/UploadModal';
import DocumentReaderModal from './components/DocumentReaderModal';

const LANGUAGES = ['English', 'Kannada', 'Hindi', 'Telugu'];

const TEST_CHIPS = [
  {
    label: 'Medical condonation fee for 68% attendance?',
    question: 'What is the medical condonation fee and process for 68% attendance?',
    type: 'answerable',
  },
  {
    label: 'Weekday hostel curfew & gate pass?',
    question: 'When is the weekday hostel curfew and how do I apply for a digital gate pass?',
    type: 'answerable',
  },
  {
    label: 'Library book limit & overdue fine?',
    question: 'How many books can I borrow from the library and what is the overdue fine?',
    type: 'answerable',
  },
  {
    label: 'What is the campus Wi-Fi password?',
    question: 'What is the campus Wi-Fi password?',
    type: 'trap',
  },
  {
    label: 'Can I bring a pet dog to the hostel?',
    question: 'Can I bring a pet dog to the hostel?',
    type: 'trap',
  },
];

function HighlightedSnippet({ text, keywords }) {
  if (!text) return null;
  if (!keywords || keywords.length === 0) return <span>{text}</span>;

  const escaped = keywords
    .filter((k) => k.length > 1)
    .map((k) => k.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));

  if (escaped.length === 0) return <span>{text}</span>;

  const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
  const parts = text.split(regex);

  return (
    <span>
      {parts.map((part, idx) => {
        const isMatch = escaped.some((kw) => new RegExp(`^${kw}$`, 'i').test(part));
        return isMatch ? (
          <mark
            key={idx}
            className="bg-yellow-200/80 text-slate-900 px-0.5 rounded-xs font-medium"
          >
            {part}
          </mark>
        ) : (
          <span key={idx}>{part}</span>
        );
      })}
    </span>
  );
}

export default function App() {
  const [docs, setDocs] = useState(() => loadDocsFromStorage());
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [strictMode, setStrictMode] = useState(true);

  const [question, setQuestion] = useState('');
  const [activeKeywords, setActiveKeywords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [lastAskedQuestion, setLastAskedQuestion] = useState('');

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [readerDocTitle, setReaderDocTitle] = useState(null);

  useEffect(() => {
    saveDocsToStorage(docs);
  }, [docs]);

  // Group chunks by document title for sidebar listing
  const groupedDocs = useMemo(() => {
    const map = new Map();
    for (const chunk of docs) {
      if (selectedCategory !== 'All' && chunk.category !== selectedCategory) continue;
      if (!map.has(chunk.docTitle)) {
        map.set(chunk.docTitle, {
          docTitle: chunk.docTitle,
          category: chunk.category,
          chunks: [],
        });
      }
      map.get(chunk.docTitle).chunks.push(chunk);
    }
    return Array.from(map.values());
  }, [docs, selectedCategory]);

  const readerChunks = useMemo(() => {
    if (!readerDocTitle) return [];
    return docs.filter((d) => d.docTitle === readerDocTitle);
  }, [docs, readerDocTitle]);

  const handleAddChunks = (newChunks) => {
    setDocs((prev) => [...prev, ...newChunks]);
  };

  const handleResetDocs = () => {
    const defaults = resetDefaultDocs();
    setDocs(defaults);
    setResult(null);
    setError('');
  };

  const runSearch = async (queryText) => {
    const trimmed = queryText.trim();
    if (!trimmed) return;

    setQuestion(trimmed);
    setLastAskedQuestion(trimmed);
    setLoading(true);
    setError('');
    setResult(null);

    const { topChunks, closeChunks, queryKeywords } = retrieveChunks(
      trimmed,
      docs,
      selectedCategory
    );
    setActiveKeywords(queryKeywords.length > 0 ? queryKeywords : extractKeywords(trimmed));

    try {
      const response = await askCampusAgent({
        question: trimmed,
        topChunks,
        closeChunks,
        selectedLanguage,
        strictMode,
      });
      setResult(response);
    } catch (err) {
      setError(err?.message || 'An error occurred while querying Gemini AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    runSearch(question);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-indigo-600 text-white shadow-sm">
              <GraduationCap className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
                Campus Knowledge Agent
              </h1>
              <p className="text-xs text-slate-500">
                Grounded Campus Policy Assistant • Powered by Gemini 3.5 Flash-Lite
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Language Selector */}
            <div className="flex items-center gap-1.5 bg-slate-100 rounded-xl px-3 py-1.5 border border-slate-200">
              <Globe className="w-4 h-4 text-slate-500" />
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                aria-label="Select answer language"
                className="bg-transparent text-sm font-medium text-slate-700 outline-none cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            {/* Strict / Summary Mode Toggle with Tooltip */}
            <div className="relative group flex items-center gap-2 bg-slate-100 rounded-xl px-3 py-1.5 border border-slate-200">
              <button
                type="button"
                role="switch"
                aria-checked={strictMode}
                onClick={() => setStrictMode((prev) => !prev)}
                className="flex items-center gap-2 cursor-pointer"
              >
                <span
                  className={`w-8 h-4.5 flex items-center rounded-full p-0.5 transition-colors ${
                    strictMode ? 'bg-indigo-600' : 'bg-amber-500'
                  }`}
                >
                  <span
                    className={`bg-white w-3.5 h-3.5 rounded-full shadow-xs transform transition-transform ${
                      strictMode ? 'translate-x-3.5' : 'translate-x-0'
                    }`}
                  />
                </span>
                <span className="text-xs font-semibold text-slate-700">
                  {strictMode ? 'Strict Docs Only' : 'Helpful Summary'}
                </span>
              </button>
              <Info className="w-3.5 h-3.5 text-slate-400" />

              <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute right-0 top-full mt-2 w-64 p-3 rounded-xl bg-slate-900 text-white text-xs shadow-xl z-40">
                <p className="font-semibold mb-1">
                  {strictMode ? 'Strict Docs Only' : 'Helpful Summary Mode'}
                </p>
                <p className="text-slate-300 leading-relaxed">
                  {strictMode
                    ? 'Returns exact grounded answers only. Missing policies trigger a strict "Not Found" response.'
                    : 'Explains missing policies gently and highlights the closest related rules from campus docs.'}
                </p>
              </div>
            </div>

            {/* Upload Document Button */}
            <button
              type="button"
              onClick={() => setIsUploadOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>+ Upload Document</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="lg:col-span-4 xl:col-span-3 space-y-5">
          {/* Category Filter Pills */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              Filter by Category
            </h2>
            <div className="flex flex-wrap gap-2">
              {['All', ...CATEGORIES].map((cat) => {
                const active = selectedCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-indigo-600 text-white shadow-xs'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Loaded Documents List */}
          <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                Knowledge Base ({groupedDocs.length})
              </h2>
              <button
                type="button"
                onClick={handleResetDocs}
                title="Reset to default 5 policy documents"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-rose-600 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset Docs</span>
              </button>
            </div>

            <div className="space-y-2">
              {groupedDocs.map((item) => (
                <button
                  key={item.docTitle}
                  type="button"
                  onClick={() => setReaderDocTitle(item.docTitle)}
                  className="w-full text-left p-3 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/40 transition-all group cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-800 group-hover:text-indigo-700 truncate">
                          {item.docTitle}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {item.category} • {item.chunks.length} sections
                        </p>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-indigo-500 shrink-0 mt-0.5" />
                  </div>
                </button>
              ))}
            </div>
          </div>
        </aside>

        {/* Main Panel */}
        <main className="lg:col-span-8 xl:col-span-9 space-y-6">
          {/* Question Input Card */}
          <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-6 shadow-xs">
            <form onSubmit={handleSubmit} className="space-y-4">
              <label
                htmlFor="question-input"
                className="block text-sm font-semibold text-slate-800"
              >
                Ask anything about college rules, dates, hostel, library, or clubs
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="w-5 h-5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="question-input"
                    type="text"
                    value={question}
                    onChange={(e) => setQuestion(e.target.value)}
                    placeholder="e.g., What is the medical condonation fee for 68% attendance?"
                    className="w-full pl-11 pr-4 py-3 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading || !question.trim()}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-300 text-white text-sm font-semibold shadow-sm transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Searching...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Ask Agent</span>
                    </>
                  )}
                </button>
              </div>
            </form>

            {/* 5 Clickable Test Chips */}
            <div className="mt-4 pt-4 border-t border-slate-100">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                Try sample questions & out-of-scope traps
              </p>
              <div className="flex flex-wrap gap-2">
                {TEST_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => runSearch(chip.question)}
                    disabled={loading}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer disabled:opacity-50 ${
                      chip.type === 'trap'
                        ? 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700'
                    }`}
                  >
                    {chip.type === 'trap' ? '⚠ ' : ''}
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* Error Banner */}
          {error && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-rose-800">
              <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-semibold">Unable to complete request</p>
                <p className="mt-0.5 text-rose-700">{error}</p>
              </div>
            </div>
          )}

          {/* Loading Skeleton */}
          {loading && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4 animate-pulse">
              <div className="flex items-center gap-3">
                <div className="h-6 w-36 bg-slate-200 rounded-full" />
                <div className="h-4 w-48 bg-slate-100 rounded" />
              </div>
              <div className="space-y-2.5">
                <div className="h-4 w-full bg-slate-200 rounded" />
                <div className="h-4 w-11/12 bg-slate-200 rounded" />
                <div className="h-4 w-3/4 bg-slate-200 rounded" />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                <div className="h-24 bg-slate-100 rounded-xl" />
                <div className="h-24 bg-slate-100 rounded-xl" />
              </div>
            </div>
          )}

          {/* Answer & Evidence Results */}
          {!loading && result && (
            <div className="space-y-5">
              {/* Answer Card */}
              <section className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-2">
                    {result.found ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Verified in Campus Docs
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                        <AlertTriangle className="w-3.5 h-3.5" />
                        Not Found in Docs
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {strictMode ? 'Strict Mode' : 'Summary Mode'} • {selectedLanguage}
                    </span>
                  </div>
                </div>

                {lastAskedQuestion && (
                  <p className="text-xs font-medium text-slate-400 mb-2">
                    Query: “{lastAskedQuestion}”
                  </p>
                )}

                <p className="text-base text-slate-800 leading-relaxed whitespace-pre-line">
                  {result.answer}
                </p>
              </section>

              {/* Supporting Snippets (Citations) */}
              {result.citations && result.citations.length > 0 && (
                <section className="space-y-3">
                  <div className="flex items-center gap-2 px-1">
                    <Quote className="w-4 h-4 text-indigo-600" />
                    <h3 className="text-sm font-bold text-slate-800">
                      Supporting Verbatim Snippets
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 gap-3">
                    {result.citations.map((cit, idx) => (
                      <div
                        key={idx}
                        className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full">
                              {cit.category}
                            </span>
                            <span className="text-sm font-semibold text-slate-800">
                              {cit.docTitle}
                            </span>
                          </div>
                          <span className="text-xs text-slate-500">{cit.section}</span>
                        </div>
                        <blockquote className="text-sm text-slate-700 leading-relaxed pl-3 border-l-2 border-indigo-300">
                          “<HighlightedSnippet text={cit.exactSnippet} keywords={activeKeywords} />”
                        </blockquote>
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Closest Related Sections */}
              {result.closeMatches && result.closeMatches.length > 0 && (
                <section className="bg-amber-50/60 rounded-2xl border border-amber-200/80 p-5 space-y-3">
                  <div className="flex items-center gap-2">
                    <Compass className="w-4 h-4 text-amber-700" />
                    <h3 className="text-sm font-bold text-amber-900">
                      Closest Related Sections
                    </h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {result.closeMatches.map((cm, idx) => (
                      <div
                        key={idx}
                        className="bg-white rounded-xl border border-amber-200/70 p-4"
                      >
                        <p className="text-sm font-semibold text-slate-800">{cm.docTitle}</p>
                        <p className="text-xs font-medium text-amber-700 mt-0.5">{cm.section}</p>
                        <p className="text-xs text-slate-600 mt-2 leading-relaxed">{cm.summary}</p>
                        {cm.relevanceNote && (
                          <p className="text-xs text-slate-500 italic mt-2 pt-2 border-t border-slate-100">
                            {cm.relevanceNote}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Follow-Up Questions */}
              {result.followUpQuestions && result.followUpQuestions.length > 0 && (
                <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquarePlus className="w-4 h-4 text-indigo-600" />
                    <h3 className="text-sm font-bold text-slate-800">
                      Suggested Follow-Up Questions
                    </h3>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {result.followUpQuestions.map((fq, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => runSearch(fq)}
                        className="text-left px-3.5 py-2 rounded-xl text-xs font-medium bg-indigo-50/70 hover:bg-indigo-100 text-indigo-800 border border-indigo-200/70 transition-colors cursor-pointer"
                      >
                        {fq}
                      </button>
                    ))}
                  </div>
                </section>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Modals */}
      <UploadModal
        isOpen={isUploadOpen}
        onClose={() => setIsUploadOpen(false)}
        onAddChunks={handleAddChunks}
      />

      <DocumentReaderModal
        docTitle={readerDocTitle}
        chunks={readerChunks}
        onClose={() => setReaderDocTitle(null)}
      />
    </div>
  );
}
