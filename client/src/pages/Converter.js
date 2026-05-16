import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

export default function Converter() {
  const [text, setText] = useState('');
  const [words, setWords] = useState([]);
  const [originalText, setOriginalText] = useState('');
  const [currentWordIndex, setCurrentWordIndex] = useState(-1);
  const [loading, setLoading] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [error, setError] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);

  const videoRef = useRef(null);
  const recognitionRef = useRef(null);
  const fileInputRef = useRef(null);

  // Play videos in sequence
  const playSequence = (wordList, startIndex = 0) => {
    if (startIndex >= wordList.length || !videoRef.current) return;

    setCurrentWordIndex(startIndex);
    const word = wordList[startIndex];
    // Sign language video files are stored in /public/signs/
    // Words not found as full-word videos fall back to letter-by-letter
    const src = `/signs/${encodeURIComponent(word)}.mp4`;

    const video = videoRef.current;
    video.src = src;
    video.load();
    video.play().catch(() => {
      // Video not found — skip to next
      playSequence(wordList, startIndex + 1);
    });

    video.onended = () => {
      playSequence(wordList, startIndex + 1);
    };
    video.onerror = () => {
      playSequence(wordList, startIndex + 1);
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setError('');
    setLoading(true);
    setWords([]);
    setCurrentWordIndex(-1);

    try {
      const { data } = await axios.post('/api/nlp/process', { text });
      if (data.success) {
        setWords(data.words);
        setOriginalText(data.text);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Processing failed');
    } finally {
      setLoading(false);
    }
  };

  const handleAudioUpload = async () => {
    if (!selectedFile) return;
    setError('');
    setTranscribing(true);
    setWords([]);
    setCurrentWordIndex(-1);

    try {
      const formData = new FormData();
      formData.append('audio_file', selectedFile);
      const { data } = await axios.post('/api/nlp/transcribe', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (data.success) {
        setWords(data.words);
        setOriginalText(data.text);
        setText(data.text);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Transcription failed');
    } finally {
      setTranscribing(false);
    }
  };

  const toggleMic = () => {
    if (!('webkitSpeechRecognition' in window || 'SpeechRecognition' in window)) {
      setError('Speech recognition is only supported in Chrome.');
      return;
    }

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.lang = 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      let final = '';
      let interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) final += event.results[i][0].transcript;
        else interim += event.results[i][0].transcript;
      }
      setText(final || interim);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
    recognitionRef.current = recognition;
  };

  const handlePlayPause = () => {
    const video = videoRef.current;
    if (!video) return;
    if (video.paused) {
      if (words.length > 0 && currentWordIndex === -1) {
        playSequence(words);
      } else {
        video.play();
      }
    } else {
      video.pause();
    }
  };

  const handleReplay = () => {
    setCurrentWordIndex(-1);
    playSequence(words);
  };

  useEffect(() => {
    if (words.length > 0) {
      setTimeout(() => playSequence(words), 300);
    }
  }, [words]);

  return (
    <div className="page">
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 36, fontWeight: 800, marginBottom: 8 }}>
          Sign Language Converter
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>
          Enter text or use your microphone to convert speech to sign language animations.
        </p>
      </div>

      <div className="two-col" style={{ alignItems: 'start' }}>
        {/* LEFT — Input Panel */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700 }}>Input</h2>
            <div className={`badge ${isListening ? 'badge-green' : 'badge-purple'}`}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: isListening ? '#4ade80' : 'var(--accent)', display: 'inline-block', animation: isListening ? 'pulse 1s infinite' : 'none' }} />
              {isListening ? 'Listening…' : 'Ready'}
            </div>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <input
                className="form-input"
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="Type your sentence here…"
                style={{ paddingRight: 52 }}
              />
              <button
                type="button"
                onClick={toggleMic}
                style={{
                  position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: isListening ? '#ef4444' : 'var(--text-muted)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  padding: 6, borderRadius: 6,
                  transition: 'color 0.2s',
                }}
                title={isListening ? 'Stop listening' : 'Start voice input'}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                  <line x1="12" y1="19" x2="12" y2="23" />
                  <line x1="8" y1="23" x2="16" y2="23" />
                </svg>
              </button>
            </div>

            <button className="btn btn-primary" type="submit" disabled={loading || !text.trim()} style={{ width: '100%', justifyContent: 'center', padding: 13, fontSize: 15 }}>
              {loading ? <span className="spinner" /> : (
                <>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <polygon points="5 3 19 12 5 21 5 3" />
                  </svg>
                  Convert to Sign Language
                </>
              )}
            </button>
          </form>

          <hr className="divider" style={{ margin: '4px 0' }} />

          {/* Audio Upload */}
          <div>
            <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--text-muted)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Or upload an audio file</p>
            <div
              onClick={() => fileInputRef.current?.click()}
              style={{
                border: '2px dashed var(--border)', borderRadius: 12, padding: '20px 16px',
                textAlign: 'center', cursor: 'pointer', color: 'var(--text-muted)', fontSize: 14,
                transition: 'border-color 0.2s',
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--accent)'}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = 'var(--border)'}
            >
              {selectedFile ? (
                <span style={{ color: 'var(--text)', fontWeight: 500 }}>{selectedFile.name}</span>
              ) : (
                <>
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" style={{ marginBottom: 8 }}>
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="17 8 12 3 7 8" /><line x1="12" y1="3" x2="12" y2="15" />
                  </svg>
                  <br />Click to choose MP3 / WAV / M4A
                </>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept=".mp3,.wav,.m4a,.ogg,.webm" style={{ display: 'none' }} onChange={(e) => setSelectedFile(e.target.files[0] || null)} />

            {selectedFile && (
              <div style={{ display: 'flex', gap: 8, marginTop: 10 }}>
                <button className="btn btn-primary" onClick={handleAudioUpload} disabled={transcribing} style={{ flex: 1, justifyContent: 'center' }}>
                  {transcribing ? <span className="spinner" /> : 'Transcribe & Convert'}
                </button>
                <button className="btn btn-ghost" onClick={() => setSelectedFile(null)}>✕</button>
              </div>
            )}
          </div>

          {/* Detected text */}
          {originalText && (
            <div style={{ background: 'var(--surface2)', borderRadius: 10, padding: 14, border: '1px solid var(--border)' }}>
              <p style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.6px', color: 'var(--text-muted)', marginBottom: 6 }}>Detected text</p>
              <p style={{ fontSize: 15, fontWeight: 500 }}>{originalText}</p>
            </div>
          )}

          {/* Sign sequence chips */}
          {words.length > 0 && (
            <div>
              <p style={{ fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.6px', color: 'var(--text-muted)', marginBottom: 10 }}>
                Sign sequence ({words.length} signs)
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {words.map((word, i) => (
                  <span key={i} className={`chip${i === currentWordIndex ? ' active' : ''}`}>{word}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* RIGHT — Video Panel */}
        <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700 }}>Sign Language Animation</h2>
            {currentWordIndex >= 0 && (
              <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 500 }}>
                {currentWordIndex + 1} / {words.length}
              </span>
            )}
          </div>

          <div style={{
            background: 'var(--surface2)', borderRadius: 12, overflow: 'hidden',
            border: '1px solid var(--border)', aspectRatio: '16/9',
            display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative'
          }}>
            <video
              ref={videoRef}
              width="100%" height="100%"
              style={{ objectFit: 'contain', display: words.length ? 'block' : 'none' }}
              preload="auto"
            />
            {words.length === 0 && (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3" style={{ marginBottom: 10 }}>
                  <circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" />
                </svg>
                <p style={{ fontSize: 13, opacity: 0.6 }}>Animation will appear here</p>
              </div>
            )}
          </div>

          {/* Currently signing */}
          {currentWordIndex >= 0 && words[currentWordIndex] && (
            <div style={{ textAlign: 'center', padding: '10px', background: 'var(--surface2)', borderRadius: 10, border: '1px solid var(--border)' }}>
              <p style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Currently signing</p>
              <p style={{ fontSize: 22, fontWeight: 700, fontFamily: 'Syne, sans-serif', color: 'var(--accent)' }}>
                {words[currentWordIndex]}
              </p>
            </div>
          )}

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="btn btn-primary" onClick={handlePlayPause} style={{ flex: 1, justifyContent: 'center' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Play / Pause
            </button>
            {words.length > 0 && (
              <button className="btn btn-secondary" onClick={handleReplay} style={{ justifyContent: 'center' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="1 4 1 10 7 10" /><path d="M3.51 15a9 9 0 1 0 .49-3.1" />
                </svg>
                Replay
              </button>
            )}
          </div>

          {/* Info note */}
          <div style={{ background: 'rgba(108,99,255,0.08)', borderRadius: 10, padding: '12px 14px', border: '1px solid rgba(108,99,255,0.2)', fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.6 }}>
            <strong style={{ color: 'var(--accent)' }}>Note:</strong> Place your sign language MP4 files in{' '}
            <code style={{ background: 'var(--surface2)', padding: '1px 5px', borderRadius: 4, fontSize: 12 }}>client/public/signs/</code>.
            Name each file after the word (e.g., <code style={{ background: 'var(--surface2)', padding: '1px 5px', borderRadius: 4, fontSize: 12 }}>Hello.mp4</code>).
            Missing videos are skipped automatically.
          </div>
        </div>
      </div>

      <style>{`
        @keyframes pulse { 0%,100% { opacity: 1 } 50% { opacity: 0.4 } }
      `}</style>
    </div>
  );
}
