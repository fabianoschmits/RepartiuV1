'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { formatBRL } from '@/lib/domain/format';

export default function AcessoTokenPage() {
  const params = useParams<{ eventId: string }>();
  const eventId = params.eventId;
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const hash = window.location.hash;
    const match = hash.match(/token=([a-f0-9]{64})/i);
    if (hash) {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
    }

    if (!match) {
      fetch('/api/guest/me', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId }),
      })
        .then((r) => (r.ok ? r.json() : Promise.reject()))
        .then(setData)
        .catch(() => setError('Link inválido ou expirado.'));
      return;
    }

    fetch('/api/guest/exchange', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId, token: match[1] }),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError('Link inválido ou revogado.'));
  }, [eventId]);

  return (
    <div style={{ minHeight: '100dvh', padding: '24px 20px 48px' }}>
      <div className="rp-container" style={{ maxWidth: 540, display: 'grid', gap: 18 }}>
        <BrandLogo href="/" size="sm" />
        <h1 style={{ margin: 0, fontSize: 26 }}>Acesso individual</h1>
        {error ? (
          <div className="rp-card" style={{ color: 'var(--red)' }}>{error}</div>
        ) : !data ? (
          <div className="rp-card">Validando acesso...</div>
        ) : (
          <div className="rp-card" style={{ display: 'grid', gap: 10 }}>
            <div style={{ fontSize: 13, color: 'var(--muted)' }}>Saldo do grupo</div>
            <div style={{ fontSize: 24, fontWeight: 700 }}>{formatBRL(Number(data.group_balance_cents ?? 0))}</div>
          </div>
        )}
      </div>
    </div>
  );
}
