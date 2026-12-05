import { GoogleGenAI, Type } from '@google/genai';

const RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    found: {
      type: Type.BOOLEAN,
      description:
        'True if the provided topChunks directly answer the user question; false if the answer is missing or out of scope.',
    },
    answer: {
      type: Type.STRING,
      description:
        'Answer written in the requested selectedLanguage. If found is false and strictMode is true, must be the localized equivalent of "Answer not found in the provided college documents."',
    },
    citations: {
      type: Type.ARRAY,
      description: 'Supporting verbatim quotes from topChunks.',
      items: {
        type: Type.OBJECT,
        properties: {
          docTitle: { type: Type.STRING },
          category: { type: Type.STRING },
          section: { type: Type.STRING },
          exactSnippet: {
            type: Type.STRING,
            description: 'Verbatim substring copied directly from the source chunk content.',
          },
        },
        required: ['docTitle', 'category', 'section', 'exactSnippet'],
      },
    },
    closeMatches: {
      type: Type.ARRAY,
      description:
        'Closest related rules from closeChunks (and/or partially related topChunks), especially when found is false.',
      items: {
        type: Type.OBJECT,
        properties: {
          docTitle: { type: Type.STRING },
          section: { type: Type.STRING },
          summary: { type: Type.STRING },
          relevanceNote: { type: Type.STRING },
        },
        required: ['docTitle', 'section', 'summary', 'relevanceNote'],
      },
    },
    followUpQuestions: {
      type: Type.ARRAY,
      description:
        'Exactly 3 natural next questions in selectedLanguage that CAN be answered by the available documents.',
      items: { type: Type.STRING },
    },
  },
  required: ['found', 'answer', 'citations', 'closeMatches', 'followUpQuestions'],
};

const STRICT_NOT_FOUND_TEXT = {
  English: 'Answer not found in the provided college documents.',
  Kannada: 'ಒದಗಿಸಲಾದ ಕಾಲೇಜು ದಾಖಲೆಗಳಲ್ಲಿ ಉತ್ತರ ಕಂಡುಬಂದಿಲ್ಲ.',
  Hindi: 'प्रदान किए गए कॉलेज दस्तावेज़ों में उत्तर नहीं मिला।',
  Telugu: 'అందించిన కళాశాల పత్రాలలో సమాధానం కనుగొనబడలేదు.',
};

function formatChunks(chunks, label) {
  if (!chunks || chunks.length === 0) return `${label}: (None)`;
  return `${label}:\n` + chunks
    .map(
      (c, idx) =>
        `[${idx + 1}] docTitle: "${c.docTitle}" | category: "${c.category}" | section: "${c.section}"\nContent: ${c.content}`
    )
    .join('\n\n');
}

const MODEL_CHAIN = [
  'gemini-3.5-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-2.5-flash-lite',
  'gemini-3-flash-preview',
];

const BUSY_ERROR_MESSAGE =
  'The AI service is momentarily busy—please tap Ask Agent again in a few seconds';

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isTransientBusyError(err) {
  const status = err?.status ?? err?.code ?? err?.error?.code;
  if (status === 503 || status === 429 || status === '503' || status === '429') {
    return true;
  }
  const msg = String(err?.message || err || '').toUpperCase();
  return (
    msg.includes('503') ||
    msg.includes('429') ||
    msg.includes('UNAVAILABLE') ||
    msg.includes('RESOURCE_EXHAUSTED')
  );
}

async function generateWithFallback(ai, prompt) {
  let lastError = null;

  for (let i = 0; i < MODEL_CHAIN.length; i++) {
    const model = MODEL_CHAIN[i];
    try {
      return await ai.models.generateContent({
        model,
        contents: prompt,
        config: {
          responseMimeType: 'application/json',
          responseSchema: RESPONSE_SCHEMA,
          temperature: 0.15,
        },
      });
    } catch (err) {
      lastError = err;
      if (!isTransientBusyError(err)) {
        const msg = String(err?.message || '');
        if (msg.trim().startsWith('{')) {
          throw new Error(BUSY_ERROR_MESSAGE);
        }
        throw err;
      }
      if (i < MODEL_CHAIN.length - 1) {
        await sleep(1500);
      }
    }
  }

  if (lastError && isTransientBusyError(lastError)) {
    throw new Error(BUSY_ERROR_MESSAGE);
  }
  throw new Error(BUSY_ERROR_MESSAGE);
}

export async function askCampusAgent({
  question,
  topChunks,
  closeChunks,
  selectedLanguage = 'English',
  strictMode = true,
}) {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_api_key_here') {
    throw new Error(
      'Missing Gemini API key. Please set VITE_GEMINI_API_KEY in your .env file and restart the dev server.'
    );
  }

  const ai = new GoogleGenAI({ apiKey });

  const strictNotFoundPhrase =
    STRICT_NOT_FOUND_TEXT[selectedLanguage] || STRICT_NOT_FOUND_TEXT.English;

  const modeInstruction = strictMode
    ? `STRICT DOCS ONLY MODE (strictMode = true):
- Only answer using facts explicitly stated in TOP_CHUNKS.
- If TOP_CHUNKS do NOT directly answer the question, you MUST set "found": false and set "answer" to exactly: "${strictNotFoundPhrase}".
- Do NOT extrapolate or invent rules.`
    : `HELPFUL SUMMARY MODE (strictMode = false):
- Answer primarily using TOP_CHUNKS.
- If TOP_CHUNKS do NOT directly answer the question, set "found": false, clearly state in ${selectedLanguage} that the exact policy is not specified in the provided documents, and give a brief helpful note based on the closest related rules in CLOSE_CHUNKS (or general campus guidance without fabricating specific numbers/dates).`;

  const prompt = `You are the Campus Knowledge Agent, an accurate, grounded assistant for college students and staff.

USER QUESTION:
"${question}"

SETTINGS:
- selectedLanguage: ${selectedLanguage}
- strictMode: ${strictMode}

${modeInstruction}

${formatChunks(topChunks, 'TOP_CHUNKS (Primary Retrieved Sections)')}

${formatChunks(closeChunks, 'CLOSE_CHUNKS (Secondary Related Sections)')}

INSTRUCTIONS FOR JSON OUTPUT:
1. "found": boolean. True ONLY if TOP_CHUNKS directly contain the answer to the user's question. False if the topic is missing or out-of-scope (e.g., Wi-Fi passwords, pets in hostel, unmentioned rules).
2. "answer": string in ${selectedLanguage}. Clear, concise, accurate.
3. "citations": array of { docTitle, category, section, exactSnippet }.
   - Include citations from TOP_CHUNKS that support your answer (empty array [] if found is false).
   - CRITICAL: "exactSnippet" MUST be an exact, verbatim substring copied from the chunk's Content (do NOT translate or paraphrase exactSnippet, keep it in the original English text of the document so users can verify the exact quote).
4. "closeMatches": array of { docTitle, section, summary, relevanceNote }.
   - Populate using CLOSE_CHUNKS (and any partially related chunks) especially when "found" is false, or when helpful related rules exist. Write summary and relevanceNote in ${selectedLanguage}.
5. "followUpQuestions": array of EXACTLY 3 strings in ${selectedLanguage}.
   - Each must be a natural next question that CAN be answered by the provided TOP_CHUNKS or CLOSE_CHUNKS.`;

  const response = await generateWithFallback(ai, prompt);

  const rawText = response.text;
  if (!rawText) {
    throw new Error('Empty response received from Gemini API.');
  }

  const parsed = JSON.parse(rawText);

  return {
    found: Boolean(parsed.found),
    answer: parsed.answer || strictNotFoundPhrase,
    citations: Array.isArray(parsed.citations) ? parsed.citations : [],
    closeMatches: Array.isArray(parsed.closeMatches) ? parsed.closeMatches : [],
    followUpQuestions: Array.isArray(parsed.followUpQuestions)
      ? parsed.followUpQuestions.slice(0, 3)
      : [],
  };
}
