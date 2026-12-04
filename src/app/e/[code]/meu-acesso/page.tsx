'use client';

import { Suspense, useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { UploadBox } from '@/components/ui/UploadBox';
import { formatBRL } from '@/lib/domain/format';

function MeuAcessoContent() {
  const searchParams = useSearchParams();
  const eventId = searchParams.get('eventId') ?? '';
  const [data, setData] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(true);
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!eventId) {
      setLoading(false);
      return;
    }
    fetch('/api/guest/me', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ eventId }),
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((d) => setData(d))
      .finally(() => setLoading(false));
  }, [eventId]);

  async function handleSendProof() {
    if (!proofFile || !eventId) return;
    setStatusMsg('Enviando comprovante...');
    const form = new FormData();
    form.append('file', proofFile);
    form.append('eventId', eventId);
    const res = await fetch('/api/guest/proof', { method: 'POST', body: form });
    if (res.ok) {
      setStatusMsg('Comprovante enviado para conferência.');
    } else {
      setStatusMsg('Não foi possível enviar o comprovante.');
    }
  }

  return (
    <div style={{ minHeight: '100dvh', padding: '24px 20px 48px' }}>
      <div className="rp-container" style={{ maxWidth: 540, display: 'grid', gap: 18 }}>
        <BrandLogo href="/" size="sm" />
        <h1 style={{ margin: 0, fontSize: 26 }}>Meu acesso no evento</h1>

        {loading ? (
          <div className="rp-card">Carregando seu acesso...</div>
        ) : !data ? (
          <div className="rp-card" style={{ fontSize: 14, color: 'var(--muted)' }}>
            Sessão não encontrada neste aparelho. Peça ao organizador o seu link individual de recuperação.
          </div>
        ) : (
          <div className="rp-card" style={{ display: 'grid', gap: 14 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>Saldo do seu grupo</div>
              <div style={{ fontSize: 24, fontWeight: 700, marginTop: 4 }}>
                {formatBRL(Number(data.group_balance_cents ?? 0))}
              </div>
            </div>

            <UploadBox label="Comprovante do pagamento" onSelect={setProofFile} />

            {proofFile && (
              <button type="button" className="rp-btn rp-btn-primary" onClick={handleSendProof}>
                Enviar comprovante
              </button>
            )}

            {statusMsg && <p style={{ margin: 0, fontSize: 13, color: 'var(--rose)' }}>{statusMsg}</p>}
          </div>
        )}
      </div>
    </div>
  );
}

export default function MeuAcessoPage() {
  return (
    <Suspense fallback={<div style={{ padding: 24 }}>Carregando...</div>}>
      <MeuAcessoContent />
    </Suspense>
  );
}
