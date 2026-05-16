import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="page">
      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '60px 0 48px' }}>
        <div className="badge badge-purple" style={{ marginBottom: 20 }}>
          <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--accent)', display: 'inline-block' }} />
          AI-Powered Sign Language
        </div>
        <h1 style={{
          fontFamily: 'Syne, sans-serif',
          fontSize: 'clamp(36px, 6vw, 72px)',
          fontWeight: 800,
          lineHeight: 1.1,
          marginBottom: 20,
          background: 'linear-gradient(135deg, #f0f0f8 30%, #6c63ff)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          Audio to Sign<br />Language Bridge
        </h1>
        <p style={{ fontSize: 18, color: 'var(--text-muted)', maxWidth: 520, margin: '0 auto 36px', lineHeight: 1.7 }}>
          Turn your words into sign language animations instantly. Type, speak, or upload audio — and watch your message come alive.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          {user ? (
            <Link to="/converter" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: 16 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polygon points="5 3 19 12 5 21 5 3" />
              </svg>
              Start Converting
            </Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary" style={{ padding: '14px 32px', fontSize: 16 }}>
                Get Started Free
              </Link>
              <Link to="/login" className="btn btn-secondary" style={{ padding: '14px 32px', fontSize: 16 }}>
                Sign In
              </Link>
            </>
          )}
        </div>
      </div>

      {/* Preview card */}
      <div style={{ maxWidth: 600, margin: '0 auto 64px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 20, overflow: 'hidden', boxShadow: '0 8px 64px rgba(108,99,255,0.15)' }}>
        <div style={{ background: 'var(--surface2)', padding: '12px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
          <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#ef4444' }} />
          <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#f59e0b' }} />
          <div style={{ width: 11, height: 11, borderRadius: '50%', background: '#22c55e' }} />
          <span style={{ marginLeft: 10, fontSize: 12, color: 'var(--text-muted)', fontWeight: 500 }}>SignBridge Converter</span>
        </div>
        <div style={{ padding: 32, textAlign: 'center' }}>
          <div style={{
            width: '100%', aspectRatio: '16/9', background: 'var(--surface2)',
            borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid var(--border)', position: 'relative', overflow: 'hidden'
          }}>
            <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
              <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" opacity="0.3" style={{ marginBottom: 12 }}>
                <path d="M18 8h1a4 4 0 0 1 0 8h-1" /><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z" />
                <line x1="6" y1="1" x2="6" y2="4" /><line x1="10" y1="1" x2="10" y2="4" /><line x1="14" y1="1" x2="14" y2="4" />
              </svg>
              <p style={{ fontSize: 13, opacity: 0.6 }}>Sign language video plays here</p>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="two-col" style={{ maxWidth: 900, margin: '0 auto' }}>
        {[
          {
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                <line x1="12" y1="19" x2="12" y2="23" />
                <line x1="8" y1="23" x2="16" y2="23" />
              </svg>
            ),
            color: 'rgba(108,99,255,0.15)',
            title: 'Voice Input',
            desc: 'Speak naturally using your microphone and watch your speech convert to sign language in real time.',
          },
          {
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ff6b6b" strokeWidth="2">
                <rect x="2" y="3" width="20" height="14" rx="2" />
                <line x1="8" y1="21" x2="16" y2="21" />
                <line x1="12" y1="17" x2="12" y2="21" />
              </svg>
            ),
            color: 'rgba(255,107,107,0.15)',
            title: 'Sign Animation',
            desc: 'Watch smooth, accurate sign language animations play word-by-word for every sentence you enter.',
          },
          {
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4ade80" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <polyline points="14 2 14 8 20 8" />
              </svg>
            ),
            color: 'rgba(74,222,128,0.15)',
            title: 'Text Input',
            desc: 'Type any sentence and our NLP pipeline processes it into ISL-compatible sign language sequences.',
          },
          {
            icon: (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#facc15" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            ),
            color: 'rgba(250,204,21,0.15)',
            title: 'History',
            desc: 'Access all your past conversions anytime. Your history is saved securely in the cloud.',
          },
        ].map(({ icon, color, title, desc }) => (
          <div key={title} className="card">
            <div style={{ width: 44, height: 44, background: color, borderRadius: 10, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 16 }}>
              {icon}
            </div>
            <h3 style={{ fontFamily: 'Syne, sans-serif', fontSize: 17, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
            <p style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.7 }}>{desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
