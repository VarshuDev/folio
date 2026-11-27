'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

interface InviteData {
  token: string;
  creatorName: string;
  portfolioSlug: string;
  expiresAt: string;
}

export default function EndorseSubmissionPage() {
  const params = useParams();
  const token = typeof params?.token === 'string' ? params.token : '';

  const [loading, setLoading] = useState(true);
  const [invite, setInvite] = useState<InviteData | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [author, setAuthor] = useState('');
  const [role, setRole] = useState('');
  const [company, setCompany] = useState('');
  const [link, setLink] = useState('');
  const [text, setText] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!token) {
      setError('Missing invitation token.');
      setLoading(false);
      return;
    }

    fetch(`/api/portfolio/endorsements/invite?token=${encodeURIComponent(token)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.ok && data.invite) {
          setInvite(data.invite);
        } else {
          setError(data.error || 'Invitation is invalid or has expired.');
        }
      })
      .catch(() => {
        setError('Unable to load endorsement invitation. Please check your network.');
      })
      .finally(() => setLoading(false));
  }, [token]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!author.trim()) {
      setSubmitError('Please enter your name.');
      return;
    }
    if (text.trim().length < 10) {
      setSubmitError('Please write at least 10 characters for your recommendation.');
      return;
    }

    setSubmitting(true);
    setSubmitError(null);

    try {
      const res = await fetch('/api/portfolio/endorsements/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token,
          author: author.trim(),
          role: role.trim(),
          company: company.trim(),
          link: link.trim(),
          text: text.trim(),
        }),
      });

      const data = await res.json();
      if (data.ok) {
        setSubmitted(true);
      } else {
        setSubmitError(data.error || 'Failed to submit recommendation.');
      }
    } catch {
      setSubmitError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const creator = invite?.creatorName || 'this creator';

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#faf8f2',
        color: '#1a1f1b',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '2.5rem 1.25rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          backgroundColor: '#ffffff',
          borderRadius: '12px',
          border: '1px solid #e5e0d3',
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)',
          padding: '2.25rem',
        }}
      >
        {/* Brand header */}
        <div style={{ marginBottom: '1.5rem', textAlign: 'center' }}>
          <div
            style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.08em',
              color: '#1f5f3e',
              marginBottom: '0.5rem',
            }}
          >
            Folio Endorsement Portal
          </div>
          <h1
            style={{
              fontSize: '1.65rem',
              fontWeight: 600,
              letterSpacing: '-0.02em',
              margin: '0 0 0.5rem',
            }}
          >
            Recommend {creator}
          </h1>
          <p style={{ margin: 0, fontSize: '0.9rem', color: '#666e64', lineHeight: 1.5 }}>
            Share a testimonial from your time working together. It will be sent directly to {creator} for review.
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '2.5rem 0', color: '#7a8277' }}>
            <span>Loading endorsement invitation...</span>
          </div>
        ) : error ? (
          <div
            style={{
              padding: '1.25rem',
              borderRadius: '8px',
              backgroundColor: '#fbf2ef',
              border: '1px solid #f1cfc6',
              color: '#8a2b16',
              fontSize: '0.9rem',
              lineHeight: 1.5,
              textAlign: 'center',
            }}
          >
            <strong style={{ display: 'block', marginBottom: '0.25rem' }}>Link Inactive</strong>
            {error}
          </div>
        ) : submitted ? (
          <div
            style={{
              padding: '2rem 1rem',
              textAlign: 'center',
              backgroundColor: '#f3f8f5',
              borderRadius: '8px',
              border: '1px solid #cfe2d7',
            }}
          >
            <div
              style={{
                width: '44px',
                height: '44px',
                margin: '0 auto 1rem',
                borderRadius: '50%',
                backgroundColor: '#1f5f3e',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.25rem',
                fontWeight: 'bold',
              }}
            >
              &#10003;
            </div>
            <h2 style={{ fontSize: '1.3rem', margin: '0 0 0.5rem', color: '#163b27' }}>
              Recommendation Submitted!
            </h2>
            <p style={{ fontSize: '0.9rem', color: '#4a5b51', lineHeight: 1.5, margin: 0 }}>
              Thank you for supporting {creator}. Your endorsement has been delivered privately to their Studio inbox for review.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
            {submitError && (
              <div
                style={{
                  padding: '0.65rem 0.85rem',
                  borderRadius: '6px',
                  backgroundColor: '#fbf2ef',
                  border: '1px solid #f1cfc6',
                  color: '#8a2b16',
                  fontSize: '0.85rem',
                }}
              >
                {submitError}
              </div>
            )}

            <div>
              <label
                htmlFor="endorse-author"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
              >
                Your Full Name <span style={{ color: '#b93815' }}>*</span>
              </label>
              <input
                id="endorse-author"
                type="text"
                required
                maxLength={120}
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g. Dr. Jane Mitchell"
                style={{
                  width: '100%',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '6px',
                  border: '1px solid #d4cfc1',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
              <div>
                <label
                  htmlFor="endorse-role"
                  style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
                >
                  Your Role / Title
                </label>
                <input
                  id="endorse-role"
                  type="text"
                  maxLength={180}
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  placeholder="e.g. Staff Engineer"
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '6px',
                    border: '1px solid #d4cfc1',
                    fontSize: '0.95rem',
                    outline: 'none',
                  }}
                />
              </div>
              <div>
                <label
                  htmlFor="endorse-company"
                  style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
                >
                  Organization
                </label>
                <input
                  id="endorse-company"
                  type="text"
                  maxLength={120}
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="e.g. Acme Labs / Stanford"
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.85rem',
                    borderRadius: '6px',
                    border: '1px solid #d4cfc1',
                    fontSize: '0.95rem',
                    outline: 'none',
                  }}
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="endorse-link"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
              >
                LinkedIn or Website Link <span style={{ color: '#889184', fontWeight: 400 }}>(optional)</span>
              </label>
              <input
                id="endorse-link"
                type="text"
                maxLength={500}
                value={link}
                onChange={(e) => setLink(e.target.value)}
                placeholder="e.g. linkedin.com/in/jane-mitchell"
                style={{
                  width: '100%',
                  padding: '0.65rem 0.85rem',
                  borderRadius: '6px',
                  border: '1px solid #d4cfc1',
                  fontSize: '0.95rem',
                  outline: 'none',
                }}
              />
            </div>

            <div>
              <label
                htmlFor="endorse-text"
                style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, marginBottom: '0.35rem' }}
              >
                Recommendation or Quote <span style={{ color: '#b93815' }}>*</span>
              </label>
              <textarea
                id="endorse-text"
                required
                maxLength={3000}
                rows={5}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="What did you build or achieve together? What makes their craftsmanship, work ethic, or leadership standout?"
                style={{
                  width: '100%',
                  padding: '0.75rem 0.85rem',
                  borderRadius: '6px',
                  border: '1px solid #d4cfc1',
                  fontSize: '0.92rem',
                  lineHeight: 1.5,
                  outline: 'none',
                  resize: 'vertical',
                }}
              />
              <div style={{ textAlign: 'right', fontSize: '0.75rem', color: '#889184', marginTop: '0.2rem' }}>
                {text.length}/3000
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              style={{
                width: '100%',
                padding: '0.75rem',
                borderRadius: '6px',
                border: 'none',
                backgroundColor: '#1f5f3e',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '0.95rem',
                cursor: submitting ? 'not-allowed' : 'pointer',
                opacity: submitting ? 0.7 : 1,
                marginTop: '0.5rem',
                transition: 'background-color 0.2s',
              }}
            >
              {submitting ? 'Submitting...' : 'Send Recommendation'}
            </button>

            <p style={{ margin: '0.5rem 0 0', fontSize: '0.75rem', color: '#7a8277', textAlign: 'center', lineHeight: 1.4 }}>
              Zero tracking. Your submission is held privately for {creator} to approve before it is added to their public portfolio.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
