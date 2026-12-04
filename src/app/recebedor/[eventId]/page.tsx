'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { BrandLogo } from '@/components/ui/BrandLogo';

export default function RecebedorPage() {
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

    const endpoint = match ? '/api/receiver/accept' : '/api/receiver/me';
    const body = match ? { eventId, token: match[1] } : { eventId };

    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setData)
      .catch(() => setError('Acesso de recebedor inválido ou revogado.'));
  }, [eventId]);

  return (
    <div style={{ minHeight: '100dvh', padding: '24px 20px 48px' }}>
      <div className="rp-container" style={{ maxWidth: 600, display: 'grid', gap: 18 }}>
        <BrandLogo href="/" size="sm" />
        <h1 style={{ margin: 0, fontSize: 26 }}>Painel do recebedor</h1>
        {error ? (
          <div className="rp-card" style={{ color: 'var(--red)' }}>{error}</div>
        ) : !data ? (
          <div className="rp-card">Validando acesso...</div>
        ) : (
          <div className="rp-card" style={{ display: 'grid', gap: 10 }}>
            <span className="rp-badge rp-badge-wine" style={{ justifySelf: 'start' }}>
              Acesso financeiro delegado
            </span>
            <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
              Você pode conferir comprovantes e confirmar ou rejeitar pagamentos deste evento.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
