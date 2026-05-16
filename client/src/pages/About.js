import React from 'react';
import { Link } from 'react-router-dom';

export default function About() {
  return (
    <div className="page" style={{ maxWidth: 760, margin: '0 auto' }}>
      <div style={{ marginBottom: 48 }}>
        <h1 style={{ fontFamily: 'Syne, sans-serif', fontSize: 40, fontWeight: 800, marginBottom: 16 }}>About SignBridge</h1>
        <p style={{ fontSize: 17, color: 'var(--text-muted)', lineHeight: 1.8 }}>
          SignBridge is a web application that converts spoken or written English into Indian Sign Language (ISL) animations, making communication more accessible for the deaf and hard-of-hearing community.
        </p>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 700, marginBottom: 16 }}>How It Works</h2>
        {[
          { n: 1, title: 'Input', desc: 'You type a sentence, speak into your microphone, or upload an audio file.' },
          { n: 2, title: 'NLP Processing', desc: 'The text is tokenized, POS-tagged, stop words are removed, and words are lemmatized. Tense is detected and a prefix word (Before / Will / Now) is added.' },
          { n: 3, title: 'Sign Mapping', desc: 'Each processed word is mapped to its corresponding sign language animation video. Words without a full-word video are spelled letter by letter.' },
          { n: 4, title: 'Animation', desc: 'The videos play in sequence, with the current sign word highlighted for easy following.' },
        ].map(({ n, title, desc }) => (
          <div key={n} style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
            <div style={{ width: 36, height: 36, background: 'rgba(108,99,255,0.15)', border: '1px solid rgba(108,99,255,0.3)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontFamily: 'Syne, sans-serif', fontWeight: 800, color: 'var(--accent)', fontSize: 14 }}>
              {n}
            </div>
            <div>
              <p style={{ fontWeight: 700, marginBottom: 4 }}>{title}</p>
              <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.7 }}>{desc}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 700, marginBottom: 16 }}>Tech Stack</h2>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[
            ['MongoDB', 'NoSQL database for storing users & conversion history'],
            ['Express.js', 'REST API backend with JWT authentication'],
            ['React', 'Responsive, dynamic frontend with React Router'],
            ['Node.js', 'Server runtime powering the NLP pipeline'],
            ['Web Speech API', 'Browser-native speech recognition'],
            ['Whisper-ready', 'Audio transcription endpoint ready to integrate'],
          ].map(([name, desc]) => (
            <div key={name} style={{ background: 'var(--surface2)', borderRadius: 10, padding: '12px 14px', border: '1px solid var(--border)' }}>
              <p style={{ fontWeight: 700, fontSize: 14, marginBottom: 4, color: 'var(--accent)' }}>{name}</p>
              <p style={{ fontSize: 13, color: 'var(--text-muted)', lineHeight: 1.5 }}>{desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div style={{ textAlign: 'center', marginTop: 48 }}>
        <Link to="/converter" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: 15 }}>
          Try the Converter
        </Link>
      </div>
    </div>
  );
}
