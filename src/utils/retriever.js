const STOPWORDS = new Set([
  'a', 'an', 'the', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
  'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
  'should', 'may', 'might', 'must', 'can', 'to', 'of', 'in', 'for', 'on',
  'with', 'at', 'by', 'from', 'as', 'into', 'through', 'during', 'before',
  'after', 'above', 'below', 'between', 'under', 'again', 'further', 'then',
  'once', 'here', 'there', 'when', 'where', 'why', 'how', 'all', 'any',
  'both', 'each', 'few', 'more', 'most', 'other', 'some', 'such', 'no',
  'nor', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just',
  'what', 'which', 'who', 'whom', 'this', 'that', 'these', 'those', 'am',
  'and', 'but', 'if', 'or', 'because', 'until', 'while', 'about', 'against',
  'i', 'me', 'my', 'we', 'our', 'you', 'your', 'he', 'she', 'it', 'they',
  'them', 'their', 'get', 'tell', 'know', 'please', 'campus', 'college',
]);

function normalizeText(text) {
  return (text || '')
    .toLowerCase()
    .replace(/[^\w\s₹%-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function extractKeywords(query) {
  const normalized = normalizeText(query);
  const tokens = normalized.split(' ').filter(Boolean);
  const keywords = tokens.filter((t) => !STOPWORDS.has(t) && t.length > 1);
  // Fallback to all non-empty tokens if everything was filtered
  return keywords.length > 0 ? Array.from(new Set(keywords)) : tokens;
}

function buildBigrams(tokens) {
  const bigrams = [];
  for (let i = 0; i < tokens.length - 1; i++) {
    bigrams.push(`${tokens[i]} ${tokens[i + 1]}`);
  }
  return bigrams;
}

/**
 * Score and retrieve top 3 primary chunks (topChunks) and next 2 secondary chunks (closeChunks).
 */
export function retrieveChunks(query, docs, selectedCategory = 'All') {
  const filteredDocs =
    selectedCategory && selectedCategory !== 'All'
      ? docs.filter((d) => d.category === selectedCategory)
      : docs;

  if (!query || !query.trim() || filteredDocs.length === 0) {
    return {
      topChunks: filteredDocs.slice(0, 3),
      closeChunks: filteredDocs.slice(3, 5),
      queryKeywords: [],
    };
  }

  const normalizedQuery = normalizeText(query);
  const queryKeywords = extractKeywords(query);
  const queryBigrams = buildBigrams(queryKeywords);

  // Compute inverse document frequency (IDF-like weight) across filteredDocs
  const docFreq = {};
  for (const kw of queryKeywords) {
    docFreq[kw] = 0;
    for (const doc of filteredDocs) {
      const combined = normalizeText(`${doc.docTitle} ${doc.section} ${doc.content}`);
      if (combined.includes(kw)) {
        docFreq[kw] += 1;
      }
    }
  }

  const totalDocs = filteredDocs.length;

  const scored = filteredDocs.map((doc) => {
    const normTitle = normalizeText(doc.docTitle);
    const normSection = normalizeText(doc.section);
    const normContent = normalizeText(doc.content);
    const normFull = `${normTitle} ${normSection} ${normContent}`;

    let score = 0;

    // 1. Weighted keyword overlap (higher weight for rarer keywords and title/section hits)
    for (const kw of queryKeywords) {
      const df = docFreq[kw] || 0;
      const idfWeight = Math.log(1 + totalDocs / (1 + df)) + 1;

      if (normContent.includes(kw)) {
        // Count occurrences (capped at 3)
        const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const matches = normContent.match(new RegExp(`\\b${escaped}\\b`, 'g'));
        const exactWordCount = matches ? matches.length : 0;
        const partialBonus = exactWordCount > 0 ? Math.min(exactWordCount, 3) * 1.5 : 0.7;
        score += partialBonus * idfWeight;
      }

      if (normSection.includes(kw)) {
        score += 2.2 * idfWeight;
      }

      if (normTitle.includes(kw)) {
        score += 1.8 * idfWeight;
      }
    }

    // 2. Exact phrase boost
    if (normalizedQuery.length >= 6 && normFull.includes(normalizedQuery)) {
      score += 12;
    } else if (queryKeywords.length >= 2) {
      const kwPhrase = queryKeywords.join(' ');
      if (normFull.includes(kwPhrase)) {
        score += 8;
      }
    }

    // 3. Bigram matching
    for (const bg of queryBigrams) {
      if (normFull.includes(bg)) {
        score += 4.5;
      }
    }

    return { doc, score };
  });

  scored.sort((a, b) => b.score - a.score);

  const nonZero = scored.filter((item) => item.score > 0);
  const ordered = nonZero.length > 0 ? nonZero.map((s) => s.doc) : scored.map((s) => s.doc);

  return {
    topChunks: ordered.slice(0, 3),
    closeChunks: ordered.slice(3, 5),
    queryKeywords,
  };
}
