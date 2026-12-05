import { useState, useEffect, useMemo } from 'react';
import {
  Search,
  Upload,
  RotateCcw,
  Globe,
  ShieldCheck,
  Sparkles,
  FileText,
  CheckCircle2,
  AlertTriangle,
  ArrowUpRight,
  Plus,
  Minus,
  Info,
  Loader2,
  BookOpen,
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

function HighlightedSnippet({ text, keywords, darkCard = false }) {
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
            className={
              darkCard
                ? 'bg-[#B9FF66] text-[#191A23] px-1 py-0.5 rounded font-semibold'
                : 'bg-[#FEF08A] text-[#191A23] px-1 py-0.5 rounded font-semibold border-b border-[#191A23]/30'
            }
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

function HeroIllustration() {
  return (
    <svg
      viewBox="0 0 460 360"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="w-full max-w-md mx-auto h-auto select-none"
      aria-hidden="true"
    >
      {/* Orbiting elliptical rings */}
      <ellipse
        cx="230"
        cy="185"
        rx="185"
        ry="72"
        transform="rotate(-18 230 185)"
        stroke="#191A23"
        strokeWidth="1.5"
        strokeDasharray="6 6"
      />
      <ellipse
        cx="230"
        cy="185"
        rx="150"
        ry="52"
        transform="rotate(14 230 185)"
        stroke="#191A23"
        strokeWidth="1.5"
      />

      {/* Soft gray geometric backdrop shapes */}
      <circle cx="118" cy="110" r="28" fill="#F3F3F3" stroke="#191A23" strokeWidth="1.5" />
      <rect
        x="298"
        y="228"
        width="74"
        height="54"
        rx="14"
        fill="#F3F3F3"
        stroke="#191A23"
        strokeWidth="1.5"
      />
      {/* Book lines inside gray card */}
      <path d="M314 246H356" stroke="#191A23" strokeWidth="2" strokeLinecap="round" />
      <path d="M314 258H348" stroke="#191A23" strokeWidth="2" strokeLinecap="round" />
      <path d="M314 270H340" stroke="#191A23" strokeWidth="2" strokeLinecap="round" />

      {/* Megaphone / Knowledge Broadcast */}
      <g transform="translate(135, 92) rotate(-14)">
        {/* Handle */}
        <path
          d="M45 96L56 146C57.5 152 63 155 69 153.5L78 151C83 149.5 86 144 84.5 138L73 92"
          fill="#191A23"
        />
        {/* Body */}
        <path
          d="M28 52L134 12V124L28 84C19 80.5 14 73 14 68C14 63 19 55.5 28 52Z"
          fill="#FFFFFF"
          stroke="#191A23"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Lime accent band */}
        <path
          d="M52 43L98 25.5V110.5L52 93V43Z"
          fill="#B9FF66"
          stroke="#191A23"
          strokeWidth="2"
        />
        {/* Mouth ellipse */}
        <ellipse
          cx="134"
          cy="68"
          rx="16"
          ry="56"
          fill="#F3F3F3"
          stroke="#191A23"
          strokeWidth="2.5"
        />
        <ellipse cx="134" cy="68" rx="7" ry="26" fill="#191A23" />
      </g>

      {/* Floating circular icon badges */}
      <circle cx="352" cy="86" r="24" fill="#191A23" />
      <path
        d="M352 74L356 83L365 86L356 89L352 98L348 89L339 86L348 83L352 74Z"
        fill="#B9FF66"
      />

      <circle cx="388" cy="154" r="22" fill="#B9FF66" stroke="#191A23" strokeWidth="1.5" />
      {/* Compass needle inside lime circle */}
      <path
        d="M396 146L390 158L378 162L384 150L396 146Z"
        fill="#191A23"
      />

      {/* Four-point Positivus stars */}
      <path
        d="M92 246L98 260L112 266L98 272L92 286L86 272L72 266L86 260L92 246Z"
        fill="#191A23"
      />
      <path
        d="M214 54L218 64L228 68L218 72L214 82L210 72L200 68L210 64L214 54Z"
        fill="#B9FF66"
        stroke="#191A23"
        strokeWidth="1.5"
      />
      <circle cx="62" cy="186" r="10" fill="#B9FF66" stroke="#191A23" strokeWidth="1.5" />
      <circle cx="244" cy="302" r="7" fill="#191A23" />
    </svg>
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
  const [expandedAccordionIdx, setExpandedAccordionIdx] = useState(0);

  const [isUploadOpen, setIsUploadOpen] = useState(false);
  const [readerDocTitle, setReaderDocTitle] = useState(null);

  useEffect(() => {
    saveDocsToStorage(docs);
  }, [docs]);

  // Group chunks by document title for Knowledge Base grid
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
    setExpandedAccordionIdx(0);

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

  // Cycle card styles for Supporting Snippets Bento Grid: #F3F3F3 -> #B9FF66 -> #191A23
  const getCitationCardTheme = (idx) => {
    const mod = idx % 3;
    if (mod === 0) {
      return {
        card: 'bg-[#F3F3F3] text-[#191A23]',
        titleHighlight: 'bg-[#B9FF66] text-[#191A23]',
        arrowBtn: 'bg-[#191A23] text-[#B9FF66] hover:bg-[#B9FF66] hover:text-[#191A23]',
        dark: false,
      };
    }
    if (mod === 1) {
      return {
        card: 'bg-[#B9FF66] text-[#191A23]',
        titleHighlight: 'bg-white text-[#191A23]',
        arrowBtn: 'bg-[#191A23] text-[#B9FF66] hover:bg-white hover:text-[#191A23]',
        dark: false,
      };
    }
    return {
      card: 'bg-[#191A23] text-white',
      titleHighlight: 'bg-white text-[#191A23]',
      arrowBtn: 'bg-white text-[#191A23] hover:bg-[#B9FF66]',
      dark: true,
    };
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#191A23]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b-[1.5px] border-[#191A23]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-4">
          {/* Geometric Brand Logo + Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#191A23] flex items-center justify-center shrink-0">
              <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
                <path
                  d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z"
                  fill="#B9FF66"
                />
              </svg>
            </div>
            <div>
              <span className="text-xl sm:text-2xl font-bold tracking-tight text-[#191A23] block leading-none">
                Campus Knowledge Agent
              </span>
              <span className="text-xs font-medium text-[#191A23]/65 mt-0.5 block">
                Grounded Policy Assistant
              </span>
            </div>
          </div>

          {/* Inline Right Controls */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Language Dropdown */}
            <div className="flex items-center gap-2 bg-[#F3F3F3] rounded-xl px-3.5 py-2 border-[1.5px] border-[#191A23]">
              <Globe className="w-4 h-4 text-[#191A23]" />
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                aria-label="Select answer language"
                className="bg-transparent text-sm font-semibold text-[#191A23] outline-none cursor-pointer"
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>

            {/* Strict Docs / Guided Summary Toggle Switch with Tooltip */}
            <div className="relative group flex items-center gap-2 bg-[#F3F3F3] rounded-xl px-3.5 py-2 border-[1.5px] border-[#191A23]">
              <button
                type="button"
                role="switch"
                aria-checked={strictMode}
                onClick={() => setStrictMode((prev) => !prev)}
                className="flex items-center gap-2.5 cursor-pointer"
              >
                <span
                  className={`w-10 h-5 flex items-center rounded-full p-0.5 border border-[#191A23] transition-colors ${
                    strictMode ? 'bg-[#191A23]' : 'bg-[#B9FF66]'
                  }`}
                >
                  <span
                    className={`w-3.5 h-3.5 rounded-full transition-transform ${
                      strictMode
                        ? 'translate-x-5 bg-[#B9FF66]'
                        : 'translate-x-0 bg-[#191A23]'
                    }`}
                  />
                </span>
                <span className="text-xs sm:text-sm font-semibold text-[#191A23]">
                  {strictMode ? 'Strict Docs' : 'Guided Summary'}
                </span>
              </button>
              <Info className="w-4 h-4 text-[#191A23]/60" />

              <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute right-0 top-full mt-2.5 w-68 p-3.5 rounded-2xl bg-[#191A23] text-white text-xs border-[1.5px] border-[#191A23] shadow-[0_4px_0_#B9FF66] z-40">
                <p className="font-bold text-[#B9FF66] mb-1">
                  {strictMode ? 'Strict Docs Only' : 'Guided Summary Mode'}
                </p>
                <p className="text-white/85 leading-relaxed">
                  {strictMode
                    ? 'Returns exact grounded answers only. Missing policies trigger a strict "Not Found" response.'
                    : 'Explains missing policies gently and highlights the closest related rules from campus docs.'}
                </p>
              </div>
            </div>

            {/* Outlined + Upload Document Button */}
            <button
              type="button"
              onClick={() => setIsUploadOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white text-[#191A23] border-[1.5px] border-[#191A23] hover:bg-[#B9FF66] text-sm font-semibold transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>+ Upload Document</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 space-y-14">
        {/* Hero Search & Ask Section */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-6">
            <h1 className="text-3xl sm:text-5xl font-bold tracking-tight text-[#191A23] leading-[1.12]">
              Navigating campus rules & policies with{' '}
              <span className="inline-block bg-[#B9FF66] px-2.5 py-0.5 rounded-xl border-[1.5px] border-[#191A23]">
                verified answers
              </span>
            </h1>

            <p className="text-base sm:text-lg text-[#191A23]/80 max-w-2xl leading-relaxed">
              Ask about academic calendars, attendance condonation, hostel curfews, library fines,
              or student club grants—grounded directly in official campus documents.
            </p>

            {/* Search Bar + Dark Ask Agent Button */}
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-[#191A23] absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  id="question-input"
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ask a campus policy question..."
                  className="w-full pl-12 pr-4 py-4 rounded-2xl border-[1.5px] border-[#191A23] bg-[#F3F3F3] text-sm sm:text-base font-medium text-[#191A23] placeholder:text-[#191A23]/45 focus:bg-white focus:outline-none shadow-[0_4px_0_#191A23]"
                />
              </div>
              <button
                type="submit"
                disabled={loading || !question.trim()}
                className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-2xl bg-[#191A23] text-white border-[1.5px] border-[#191A23] hover:bg-[#B9FF66] hover:text-[#191A23] disabled:opacity-50 text-sm sm:text-base font-semibold shadow-[0_4px_0_#191A23] transition-colors cursor-pointer disabled:cursor-not-allowed shrink-0"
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
            </form>

            {/* Sample Question & Out-of-Scope Trap Chips */}
            <div className="space-y-2.5 pt-1">
              <p className="text-xs font-bold uppercase tracking-wider text-[#191A23]/65">
                Try sample questions & out-of-scope traps
              </p>
              <div className="flex flex-wrap gap-2">
                {TEST_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() => runSearch(chip.question)}
                    disabled={loading}
                    className={`px-3.5 py-2 rounded-full text-xs font-semibold border-[1.5px] border-[#191A23] transition-all cursor-pointer disabled:opacity-50 ${
                      chip.type === 'trap'
                        ? 'bg-[#191A23] text-[#B9FF66] hover:bg-[#B9FF66] hover:text-[#191A23]'
                        : 'bg-[#F3F3F3] text-[#191A23] hover:bg-[#B9FF66]'
                    }`}
                  >
                    {chip.type === 'trap' ? '⚠ ' : ''}
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Hero Vector Illustration */}
          <div className="lg:col-span-5">
            <HeroIllustration />
          </div>
        </section>

        {/* Error Banner */}
        {error && (
          <section className="rounded-3xl bg-[#191A23] text-white border-[1.5px] border-[#191A23] shadow-[0_5px_0_#B9FF66] p-6 flex items-start gap-4">
            <div className="p-2.5 rounded-xl bg-[#B9FF66] text-[#191A23] shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <p className="font-bold text-base text-[#B9FF66]">Unable to complete request</p>
              <p className="mt-1 text-sm text-white/90">{error}</p>
            </div>
          </section>
        )}

        {/* Loading Skeleton */}
        {loading && (
          <section className="rounded-3xl bg-[#F3F3F3] border-[1.5px] border-[#191A23] shadow-[0_5px_0_#191A23] p-6 sm:p-8 space-y-5 animate-pulse">
            <div className="flex items-center gap-3">
              <div className="h-7 w-40 bg-[#191A23]/15 rounded-full" />
              <div className="h-5 w-48 bg-[#191A23]/10 rounded-full" />
            </div>
            <div className="space-y-3">
              <div className="h-4 w-full bg-[#191A23]/15 rounded" />
              <div className="h-4 w-11/12 bg-[#191A23]/15 rounded" />
              <div className="h-4 w-3/4 bg-[#191A23]/15 rounded" />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              <div className="h-28 bg-white rounded-2xl border border-[#191A23]/20" />
              <div className="h-28 bg-[#B9FF66]/40 rounded-2xl border border-[#191A23]/20" />
            </div>
          </section>
        )}

        {/* Dynamic Workspace: Answer & Evidence Cards */}
        {!loading && result && (
          <div className="space-y-12">
            {/* Main Answer Card */}
            <section
              className={`rounded-3xl border-[1.5px] border-[#191A23] shadow-[0_5px_0_#191A23] p-6 sm:p-8 ${
                result.found
                  ? 'bg-[#B9FF66]/35 text-[#191A23]'
                  : 'bg-[#191A23] text-white'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex flex-wrap items-center gap-2.5">
                  {result.found ? (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#B9FF66] text-[#191A23] border-[1.5px] border-[#191A23]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Verified in Campus Docs
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold bg-[#B9FF66] text-[#191A23]">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Not Found in Docs
                    </span>
                  )}

                  <span
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border ${
                      result.found
                        ? 'bg-white text-[#191A23] border-[#191A23]'
                        : 'bg-white/10 text-white border-white/25'
                    }`}
                  >
                    <ShieldCheck className="w-3.5 h-3.5" />
                    {strictMode ? 'Strict Docs' : 'Guided Summary'} • {selectedLanguage}
                  </span>
                </div>
              </div>

              {lastAskedQuestion && (
                <p
                  className={`text-xs font-semibold mb-2 ${
                    result.found ? 'text-[#191A23]/65' : 'text-[#B9FF66]'
                  }`}
                >
                  Query: “{lastAskedQuestion}”
                </p>
              )}

              <p className="text-base sm:text-lg font-medium leading-relaxed whitespace-pre-line">
                {result.answer}
              </p>

              {/* Suggested Follow-Up Questions (Neo-Brutalist Pill Tags) */}
              {result.followUpQuestions && result.followUpQuestions.length > 0 && (
                <div
                  className={`mt-6 pt-5 border-t ${
                    result.found ? 'border-[#191A23]/20' : 'border-white/20'
                  }`}
                >
                  <p
                    className={`text-xs font-bold uppercase tracking-wider mb-3 ${
                      result.found ? 'text-[#191A23]/75' : 'text-[#B9FF66]'
                    }`}
                  >
                    Suggested Follow-Up Questions
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {result.followUpQuestions.map((fq, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => runSearch(fq)}
                        className={`text-left px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border-[1.5px] transition-all cursor-pointer ${
                          result.found
                            ? 'bg-white text-[#191A23] border-[#191A23] hover:bg-[#191A23] hover:text-[#B9FF66]'
                            : 'bg-white/10 text-white border-white/30 hover:bg-[#B9FF66] hover:text-[#191A23] hover:border-[#B9FF66]'
                        }`}
                      >
                        {fq}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Supporting Snippets (2-Column Bento Grid) */}
            {result.citations && result.citations.length > 0 && (
              <section className="space-y-5">
                <div className="flex flex-wrap items-center gap-4">
                  <h2 className="inline-block bg-[#B9FF66] px-3 py-1 rounded-lg border-[1.5px] border-[#191A23] text-xl sm:text-2xl font-bold text-[#191A23]">
                    Supporting Snippets
                  </h2>
                  <p className="text-sm text-[#191A23]/75">
                    Verbatim quotes retrieved from official campus documents
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {result.citations.map((cit, idx) => {
                    const theme = getCitationCardTheme(idx);
                    return (
                      <div
                        key={idx}
                        className={`rounded-3xl border-[1.5px] border-[#191A23] shadow-[0_5px_0_#191A23] p-6 flex flex-col justify-between gap-4 ${theme.card}`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div className="space-y-1.5">
                              <span
                                className={`inline-block px-2.5 py-0.5 rounded-lg text-sm font-bold ${theme.titleHighlight}`}
                              >
                                {cit.docTitle}
                              </span>
                              <p
                                className={`text-xs font-semibold ${
                                  theme.dark ? 'text-white/75' : 'text-[#191A23]/70'
                                }`}
                              >
                                {cit.category} • {cit.section}
                              </p>
                            </div>
                          </div>

                          <blockquote
                            className={`text-sm leading-relaxed pl-3.5 border-l-2 ${
                              theme.dark
                                ? 'border-[#B9FF66] text-white/95'
                                : 'border-[#191A23] text-[#191A23]'
                            }`}
                          >
                            “
                            <HighlightedSnippet
                              text={cit.exactSnippet}
                              keywords={activeKeywords}
                              darkCard={theme.dark}
                            />
                            ”
                          </blockquote>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <button
                            type="button"
                            onClick={() => setReaderDocTitle(cit.docTitle)}
                            className="inline-flex items-center gap-2.5 text-sm font-semibold group cursor-pointer"
                          >
                            <span
                              className={`w-9 h-9 rounded-full flex items-center justify-center transition-colors ${theme.arrowBtn}`}
                            >
                              <ArrowUpRight className="w-4 h-4" />
                            </span>
                            <span className="group-hover:underline">Open full source doc</span>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Closest Related Sections (Numbered Accordion Stack) */}
            {result.closeMatches && result.closeMatches.length > 0 && (
              <section className="space-y-5">
                <div className="flex flex-wrap items-center gap-4">
                  <h2 className="inline-block bg-[#B9FF66] px-3 py-1 rounded-lg border-[1.5px] border-[#191A23] text-xl sm:text-2xl font-bold text-[#191A23]">
                    Closest Related Sections
                  </h2>
                  <p className="text-sm text-[#191A23]/75">
                    Nearest available campus rules related to your query
                  </p>
                </div>

                <div className="space-y-4">
                  {result.closeMatches.map((cm, idx) => {
                    const isExpanded = expandedAccordionIdx === idx;
                    const num = String(idx + 1).padStart(2, '0');
                    return (
                      <div
                        key={idx}
                        className={`rounded-3xl border-[1.5px] border-[#191A23] shadow-[0_5px_0_#191A23] transition-colors overflow-hidden ${
                          isExpanded ? 'bg-[#B9FF66]' : 'bg-[#F3F3F3]'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedAccordionIdx(isExpanded ? -1 : idx)
                          }
                          className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left cursor-pointer"
                        >
                          <div className="flex items-center gap-4 min-w-0">
                            <span className="text-2xl sm:text-3xl font-bold text-[#191A23] shrink-0">
                              {num}
                            </span>
                            <div className="min-w-0">
                              <p className="text-base sm:text-lg font-bold text-[#191A23] truncate">
                                {cm.docTitle}
                              </p>
                              <p className="text-xs sm:text-sm font-medium text-[#191A23]/75 truncate">
                                {cm.section}
                              </p>
                            </div>
                          </div>

                          <span className="w-10 h-10 rounded-full border-[1.5px] border-[#191A23] bg-[#F3F3F3] text-[#191A23] flex items-center justify-center shrink-0">
                            {isExpanded ? (
                              <Minus className="w-4 h-4" />
                            ) : (
                              <Plus className="w-4 h-4" />
                            )}
                          </span>
                        </button>

                        {isExpanded && (
                          <div className="px-6 pb-6 pt-2 border-t-[1.5px] border-[#191A23] space-y-2.5">
                            <p className="text-sm text-[#191A23] leading-relaxed">
                              {cm.summary}
                            </p>
                            {cm.relevanceNote && (
                              <p className="text-xs font-semibold text-[#191A23]/80">
                                Relevance: {cm.relevanceNote}
                              </p>
                            )}
                            <button
                              type="button"
                              onClick={() => setReaderDocTitle(cm.docTitle)}
                              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#191A23] underline cursor-pointer pt-1"
                            >
                              <span>Read {cm.docTitle}</span>
                              <ArrowUpRight className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Knowledge Base & Categories Section (2-Column Document Cards) */}
        <section className="space-y-6 pt-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-4">
              <h2 className="inline-block bg-[#B9FF66] px-3 py-1 rounded-lg border-[1.5px] border-[#191A23] text-2xl sm:text-3xl font-bold text-[#191A23]">
                Knowledge Base
              </h2>
              <p className="text-sm sm:text-base text-[#191A23]/75">
                {groupedDocs.length} loaded policy {groupedDocs.length === 1 ? 'document' : 'documents'} • Click any card to read all sections
              </p>
            </div>

            <button
              type="button"
              onClick={handleResetDocs}
              title="Reset to default 5 policy documents"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F3F3F3] hover:bg-[#191A23] hover:text-[#B9FF66] text-[#191A23] border-[1.5px] border-[#191A23] text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Docs</span>
            </button>
          </div>

          {/* Category Filter Pills */}
          <div className="flex flex-wrap gap-2.5">
            {['All', ...CATEGORIES].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold border-[1.5px] border-[#191A23] transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#191A23] text-[#B9FF66]'
                      : 'bg-[#F3F3F3] text-[#191A23] hover:bg-[#B9FF66]'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>

          {/* 2-Column Document Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {groupedDocs.map((item) => {
              const previewText = item.chunks[0]?.content || '';
              return (
                <div
                  key={item.docTitle}
                  className="rounded-3xl bg-white border-[1.5px] border-[#191A23] shadow-[0_5px_0_#191A23] p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-4">
                    {/* Top Row: Lime Icon Badge + Title/Category + Read Action Icon */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5">
                        <div className="w-12 h-12 rounded-2xl bg-[#B9FF66] border-[1.5px] border-[#191A23] flex items-center justify-center shrink-0">
                          <FileText className="w-6 h-6 text-[#191A23]" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-[#191A23] leading-snug">
                            {item.docTitle}
                          </h3>
                          <span className="inline-block mt-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-[#F3F3F3] border border-[#191A23]/40 text-[#191A23]">
                            {item.category}
                          </span>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => setReaderDocTitle(item.docTitle)}
                        aria-label={`Read ${item.docTitle}`}
                        className="w-9 h-9 rounded-full bg-[#191A23] text-[#B9FF66] hover:bg-[#B9FF66] hover:text-[#191A23] border border-[#191A23] flex items-center justify-center transition-colors cursor-pointer shrink-0"
                      >
                        <ArrowUpRight className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Divider Line */}
                    <div className="border-t-[1.5px] border-[#191A23]" />

                    {/* Chunk Summary */}
                    <p className="text-sm text-[#191A23]/80 leading-relaxed line-clamp-2">
                      {previewText}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <span className="text-xs font-bold text-[#191A23]/65">
                      {item.chunks.length} {item.chunks.length === 1 ? 'section' : 'sections'} indexed
                    </span>
                    <button
                      type="button"
                      onClick={() => setReaderDocTitle(item.docTitle)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#191A23] text-white hover:bg-[#B9FF66] hover:text-[#191A23] border-[1.5px] border-[#191A23] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Read Full Doc</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </main>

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
