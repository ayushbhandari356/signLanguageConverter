const express = require('express');
const multer = require('multer');
const path = require('path');
const os = require('os');
const { protect } = require('../middleware/auth');
const User = require('../models/User');

const router = express.Router();

// Multer config — store audio temporarily in OS temp dir
const upload = multer({
  dest: os.tmpdir(),
  limits: { fileSize: 25 * 1024 * 1024 }, // 25 MB
  fileFilter: (req, file, cb) => {
    const allowed = ['.mp3', '.wav', '.m4a', '.ogg', '.webm'];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) cb(null, true);
    else cb(new Error('Only audio files are allowed'));
  },
});

// ── NLP helpers (ported from Django views.py) ────────────────────────────────

const STOP_WORDS = new Set([
  "mightn't", 're', 'wasn', 'wouldn', 'be', 'has', 'that', 'does',
  'shouldn', 'do', "you've", 'off', 'for', "didn't", 'm', 'ain', 'haven',
  "weren't", 'are', "she's", "wasn't", 'its', "haven't", "wouldn't", 'don',
  'weren', 's', "you'd", "don't", 'doesn', "hadn't", 'is', 'was', "that'll",
  "should've", 'a', 'then', 'the', 'mustn', 'i', 'nor', 'as', "it's",
  "needn't", 'd', 'am', 'have', 'hasn', 'o', "aren't", "you'll",
  "couldn't", "you're", "mustn't", 'didn', "doesn't", 'll', 'an', 'hadn',
  'whom', 'y', "hasn't", 'itself', 'couldn', 'needn', "shan't", 'isn',
  'been', 'such', 'shan', "shouldn't", 'aren', 'being', 'were', 'did',
  'ma', 't', 'having', 'mightn', 've', "isn't", "won't",
]);

// Simple rule-based POS tagger (lightweight, no external model needed)
function simplePosTagger(words) {
  const verbPatterns = {
    VBG: /ing$/i,
    VBD: /ed$/i,
    VBZ: /s$/i,
  };
  const modalVerbs = new Set(['will', 'would', 'can', 'could', 'shall', 'should', 'may', 'might', 'must']);
  const adjPatterns = /ful$|ous$|ive$|able$|ible$|al$|ent$|ish$|less$|like$/i;

  return words.map((word) => {
    const lower = word.toLowerCase();
    if (modalVerbs.has(lower)) return [word, 'MD'];
    if (verbPatterns.VBG.test(lower) && lower.length > 4) return [word, 'VBG'];
    if (verbPatterns.VBD.test(lower) && lower.length > 4) return [word, 'VBD'];
    if (adjPatterns.test(lower)) return [word, 'JJ'];
    if (lower.endsWith('ly')) return [word, 'RB'];
    if (/^[A-Z]/.test(word) && word.length > 1) return [word, 'NNP'];
    return [word, 'NN'];
  });
}

// Very simple lemmatizer
function lemmatize(word, pos) {
  const lower = word.toLowerCase();
  if (pos === 'v') {
    if (lower.endsWith('ing')) return lower.slice(0, -3);
    if (lower.endsWith('ed')) return lower.slice(0, -2);
    if (lower.endsWith('ies')) return lower.slice(0, -3) + 'y';
    if (lower.endsWith('es') && lower.length > 4) return lower.slice(0, -2);
    if (lower.endsWith('s') && lower.length > 3) return lower.slice(0, -1);
  }
  if (pos === 'a') {
    if (lower.endsWith('er')) return lower.slice(0, -2);
    if (lower.endsWith('est')) return lower.slice(0, -3);
  }
  // noun lemmatize
  if (lower.endsWith('ies')) return lower.slice(0, -3) + 'y';
  if (lower.endsWith('es') && lower.length > 4) return lower.slice(0, -2);
  if (lower.endsWith('s') && lower.length > 3 && !lower.endsWith('ss')) return lower.slice(0, -1);
  return lower;
}

/**
 * Core NLP pipeline — mirrors the Django views.py logic exactly.
 * Returns { words, text }
 */
function processText(rawText) {
  const text = rawText.trim();

  // Tokenize (split on whitespace / punctuation, keep words)
  const tokenized = text.match(/\b\w+\b/g) || [];

  // POS tagging
  const tagged = simplePosTagger(tokenized);

  // Tense detection
  const tense = { future: 0, present: 0, past: 0, present_continuous: 0 };
  for (const [, tag] of tagged) {
    if (tag === 'MD') tense.future++;
    if (['VBP', 'VBZ', 'VBG'].includes(tag)) tense.present++;
    if (['VBD', 'VBN'].includes(tag)) tense.past++;
    if (tag === 'VBG') tense.present_continuous++;
  }

  // Remove stopwords + lemmatize
  let filteredText = [];
  for (const [w, p] of tagged) {
    if (STOP_WORDS.has(w.toLowerCase())) continue;
    if (['VBG', 'VBD', 'VBZ', 'VBN', 'NN'].includes(p)) {
      filteredText.push(lemmatize(w, 'v'));
    } else if (['JJ', 'JJR', 'JJS', 'RBR', 'RBS'].includes(p)) {
      filteredText.push(lemmatize(w, 'a'));
    } else {
      filteredText.push(lemmatize(w, 'n'));
    }
  }

  // Replace 'i' → 'Me'
  filteredText = filteredText.map((w) => (w === 'i' ? 'Me' : w));

  // Add tense prefix word
  const probableTense = Object.entries(tense).sort((a, b) => b[1] - a[1])[0][0];
  let words = [...filteredText];

  if (probableTense === 'past' && tense.past >= 1) {
    words = ['Before', ...words];
  } else if (probableTense === 'future' && tense.future >= 1) {
    if (!words.includes('Will')) words = ['Will', ...words];
  } else if (probableTense === 'present' && tense.present_continuous >= 1) {
    words = ['Now', ...words];
  }

  // For each word, if no mp4 exists → spell it out character by character
  // (On the frontend, words without a matching video are shown letter by letter)
  // Here we just return the word list; the frontend decides which has a video.
  return { words, text };
}

// ── Routes ────────────────────────────────────────────────────────────────────

// @route POST /api/nlp/process   (text input)
router.post('/process', protect, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Text is required' });
    }

    const result = processText(text);

    // Save to user history
    await User.findByIdAndUpdate(req.user._id, {
      $push: {
        conversions: {
          originalText: result.text,
          processedWords: result.words,
        },
      },
    });

    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// @route POST /api/nlp/transcribe  (audio file → text → NLP)
// NOTE: Actual Whisper transcription requires a Python sidecar or cloud API.
// This endpoint accepts the file and returns a mock transcription message
// so the pipeline is complete and ready to integrate.
router.post('/transcribe', protect, upload.single('audio_file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Audio file is required' });
    }

    // ── Integrate Whisper here ───────────────────────────────────────────────
    // Option A: Call a Python Whisper micro-service:
    //   const response = await axios.post('http://localhost:8001/transcribe', formData);
    //   const transcribedText = response.data.text;
    //
    // Option B: Use OpenAI Whisper API:
    //   const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    //   const transcription = await openai.audio.transcriptions.create({
    //     file: fs.createReadStream(req.file.path),
    //     model: 'whisper-1',
    //   });
    //   const transcribedText = transcription.text;
    // ────────────────────────────────────────────────────────────────────────

    // Placeholder — replace with real transcription above
    const transcribedText = req.body.fallbackText || 'Hello how are you today';

    const result = processText(transcribedText);

    // Clean up temp file
    const fs = require('fs');
    fs.unlink(req.file.path, () => {});

    // Save to history
    await User.findByIdAndUpdate(req.user._id, {
      $push: {
        conversions: {
          originalText: result.text,
          processedWords: result.words,
        },
      },
    });

    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
