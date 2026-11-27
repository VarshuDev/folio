'use client';

import React, { useEffect, useState } from 'react';
import type { EndorsementSubmission } from '@/lib/endorsements/repository';

interface EndorsementInboxProps {
  portfolioSlug: string;
  creatorName: string;
  onApprove: (rec: { author: string; role: string; company: string; text: string; link: string }) => void;
  onToast: (msg: string) => void;
}

export function EndorsementInbox({
  portfolioSlug,
  creatorName,
  onApprove,
  onToast,
}: EndorsementInboxProps) {
  const [submissions, setSubmissions] = useState<EndorsementSubmission[]>([]);
  const [loading, setLoading] = useState(false);
  const [generatingLink, setGeneratingLink] = useState(false);
  const [inviteLink, setInviteLink] = useState<string | null>(null);

  const targetSlug = (portfolioSlug || 'creator').toLowerCase();

  const loadSubmissions = () => {
    setLoading(true);
    fetch(`/api/portfolio/endorsements/list?slug=${encodeURIComponent(targetSlug)}&status=pending`)
      .then((res) => res.json())
      .then((data) => {
        if (data.ok && Array.isArray(data.submissions)) {
          setSubmissions(data.submissions);
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadSubmissions();
  }, [targetSlug]);

  const handleGenerateInvite = async () => {
    setGeneratingLink(true);
    try {
      const res = await fetch('/api/portfolio/endorsements/invite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          portfolioSlug: targetSlug,
          creatorName: creatorName || 'Portfolio Creator',
          validDays: 30,
        }),
      });
      const data = await res.json();
      if (data.ok && data.inviteUrl) {
        const fullUrl = `${window.location.origin}${data.inviteUrl}`;
        setInviteLink(fullUrl);
        await navigator.clipboard.writeText(fullUrl).catch(() => {});
        onToast('Private endorsement invitation link copied to clipboard!');
      } else {
        onToast('Failed to create invitation link.');
      }
    } catch {
      onToast('Network error generating invite link.');
    } finally {
      setGeneratingLink(false);
    }
  };

  const handleAction = async (submission: EndorsementSubmission, status: 'approved' | 'rejected') => {
    try {
      const res = await fetch('/api/portfolio/endorsements/action', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ submissionId: submission.id, status }),
      });
      const data = await res.json();
      if (data.ok) {
        if (status === 'approved') {
          onApprove({
            author: submission.author,
            role: submission.role,
            company: submission.company,
            text: submission.text,
            link: submission.link,
          });
          onToast(`Added endorsement from ${submission.author} to your portfolio!`);
        } else {
          onToast('Endorsement declined.');
        }
        setSubmissions((current) => current.filter((s) => s.id !== submission.id));
      }
    } catch {
      onToast('Action failed. Please try again.');
    }
  };

  return (
    <div
      className="endorsement-inbox"
      style={{
        marginTop: '1rem',
        marginBottom: '1rem',
        padding: '1rem',
        borderRadius: '8px',
        backgroundColor: '#f6f8f6',
        border: '1px solid #d0ddd5',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
          marginBottom: '0.75rem',
        }}
      >
        <div>
          <strong style={{ fontSize: '0.9rem', color: '#163b27' }}>
            Testimonial &amp; Endorsement Collection
          </strong>
          <p style={{ margin: '0.2rem 0 0', fontSize: '0.8rem', color: '#4a5b51' }}>
            Invite colleagues, mentors, or professors to submit a quote for your portfolio.
          </p>
        </div>
        <button
          type="button"
          onClick={handleGenerateInvite}
          disabled={generatingLink}
          style={{
            padding: '0.45rem 0.85rem',
            borderRadius: '6px',
            border: '1px solid #1f5f3e',
            backgroundColor: '#1f5f3e',
            color: '#fff',
            fontSize: '0.82rem',
            fontWeight: 600,
            cursor: generatingLink ? 'not-allowed' : 'pointer',
          }}
        >
          {generatingLink ? 'Creating...' : '+ Invite an Endorsement'}
        </button>
      </div>

      {inviteLink && (
        <div
          style={{
            marginBottom: '0.75rem',
            padding: '0.5rem 0.75rem',
            backgroundColor: '#fff',
            border: '1px solid #b8cfc2',
            borderRadius: '6px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.5rem',
            fontSize: '0.8rem',
          }}
        >
          <span style={{ color: '#2d4b3b', wordBreak: 'break-all' }}>{inviteLink}</span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard.writeText(inviteLink).catch(() => {});
              onToast('Link copied to clipboard!');
            }}
            style={{
              padding: '0.25rem 0.5rem',
              borderRadius: '4px',
              border: '1px solid #c0d1c7',
              backgroundColor: '#edf4f0',
              fontSize: '0.75rem',
              fontWeight: 600,
              cursor: 'pointer',
              flexShrink: 0,
            }}
          >
            Copy
          </button>
        </div>
      )}

      {/* Submissions Inbox */}
      {submissions.length > 0 && (
        <div style={{ marginTop: '0.75rem' }}>
          <div
            style={{
              fontSize: '0.8rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              color: '#1f5f3e',
              marginBottom: '0.5rem',
            }}
          >
            Pending Review ({submissions.length})
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {submissions.map((sub) => (
              <div
                key={sub.id}
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '6px',
                  border: '1px solid #d4dfd8',
                  padding: '0.85rem',
                  boxShadow: '0 1px 4px rgba(0,0,0,0.02)',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'baseline',
                    justifyContent: 'space-between',
                    marginBottom: '0.35rem',
                  }}
                >
                  <div>
                    <strong style={{ fontSize: '0.9rem', color: '#1a221e' }}>{sub.author}</strong>
                    {(sub.role || sub.company) && (
                      <span style={{ fontSize: '0.8rem', color: '#627067', marginLeft: '0.4rem' }}>
                        {[sub.role, sub.company].filter(Boolean).join(' at ')}
                      </span>
                    )}
                  </div>
                  <span style={{ fontSize: '0.72rem', color: '#88988d' }}>
                    {new Date(sub.submittedAt).toLocaleDateString()}
                  </span>
                </div>
                <p
                  style={{
                    fontSize: '0.85rem',
                    color: '#2a3630',
                    lineHeight: 1.5,
                    margin: '0.25rem 0 0.6rem',
                    fontStyle: 'italic',
                  }}
                >
                  &ldquo;{sub.text}&rdquo;
                </p>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => handleAction(sub, 'approved')}
                    style={{
                      padding: '0.3rem 0.65rem',
                      borderRadius: '4px',
                      border: 'none',
                      backgroundColor: '#1f5f3e',
                      color: '#ffffff',
                      fontSize: '0.78rem',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Approve &amp; add to portfolio
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAction(sub, 'rejected')}
                    style={{
                      padding: '0.3rem 0.65rem',
                      borderRadius: '4px',
                      border: '1px solid #d4d0c8',
                      backgroundColor: '#faf9f5',
                      color: '#656b63',
                      fontSize: '0.78rem',
                      cursor: 'pointer',
                    }}
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
