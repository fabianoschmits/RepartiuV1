'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { formatPhone, validMobile } from '@/lib/domain/format';

interface InviteData {
  event_id: string;
  title: string;
  event_type?: string;
  starts_at?: string;
  place_name?: string;
  address?: string;
  status: string;
  confirmed_count?: number;
  capacity?: number | null;
}

export default function ConvitePublicoPage() {
  const params = useParams<{ code: string }>();
  const router = useRouter();
  const code = params.code;

  const [invite, setInvite] = useState<InviteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [eats, setEats] = useState(true);
  const [drinksSoft, setDrinksSoft] = useState(true);
  const [drinksAlcohol, setDrinksAlcohol] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/guest/invite', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code }),
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Convite indisponível');
        return res.json();
      })
      .then((data) => setInvite(data))
      .catch(() => setInvite(null))
      .finally(() => setLoading(false));
  }, [code]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Informe seu nome.');
      return;
    }
    if (!validMobile(phone)) {
      setError('Informe um WhatsApp válido no formato (XX) 9XXXX-XXXX.');
      return;
    }
    setSubmitting(true);
    try {
      const requestId = crypto.randomUUID();
      const res = await fetch('/api/guest/rsvp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          name: name.trim(),
          phone,
          requestId,
          consumption: {
            eats,
            drinks_soft: drinksSoft,
            drinks_alcohol: drinksAlcohol,
          },
          companions: [],
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data?.error ?? 'Não foi possível confirmar presença.');
        return;
      }
      router.push(`/e/${code}/meu-acesso?eventId=${data.event_id}`);
    } catch {
      setError('Erro de conexão ao confirmar presença.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div style={{ minHeight: '100dvh', padding: '24px 20px 48px' }}>
      <div className="rp-container" style={{ maxWidth: 540, display: 'grid', gap: 18 }}>
        <BrandLogo href="/" size="sm" />

        {loading ? (
          <div className="rp-card">Carregando convite...</div>
        ) : !invite ? (
          <div className="rp-card">Convite não encontrado ou encerrado.</div>
        ) : (
          <>
            <div className="rp-card" style={{ display: 'grid', gap: 8 }}>
              <span className="rp-badge rp-badge-wine" style={{ justifySelf: 'start' }}>
                {invite.event_type || 'Encontro'}
              </span>
              <h1 style={{ margin: 0, fontSize: 28 }}>{invite.title}</h1>
              {invite.starts_at && (
                <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
                  {new Date(invite.starts_at).toLocaleString('pt-BR')}
                </p>
              )}
              {(invite.place_name || invite.address) && (
                <p style={{ margin: 0, fontSize: 14, color: 'var(--rose)' }}>
                  {[invite.place_name, invite.address].filter(Boolean).join(' • ')}
                </p>
              )}
            </div>

            <form onSubmit={onSubmit} className="rp-card" style={{ display: 'grid', gap: 14 }}>
              <h2 style={{ margin: 0, fontSize: 20 }}>Confirmar presença</h2>

              <div>
                <label className="rp-label" htmlFor="g-name">Seu nome</label>
                <input id="g-name" className="rp-input" value={name} onChange={(e) => setName(e.target.value)} required />
              </div>

              <div>
                <label className="rp-label" htmlFor="g-phone">WhatsApp</label>
                <input
                  id="g-phone"
                  type="tel"
                  className="rp-input"
                  value={phone}
                  onChange={(e) => setPhone(formatPhone(e.target.value))}
                  placeholder="(11) 99999-9999"
                  required
                />
              </div>

              <div style={{ display: 'grid', gap: 8 }}>
                <span className="rp-label" style={{ marginBottom: 0 }}>O que você vai consumir?</span>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15 }}>
                  <input type="checkbox" checked={eats} onChange={(e) => setEats(e.target.checked)} /> Comida
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15 }}>
                  <input type="checkbox" checked={drinksSoft} onChange={(e) => setDrinksSoft(e.target.checked)} /> Bebida sem álcool
                </label>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15 }}>
                  <input type="checkbox" checked={drinksAlcohol} onChange={(e) => setDrinksAlcohol(e.target.checked)} /> Álcool
                </label>
              </div>

              {error && <p style={{ margin: 0, fontSize: 13, color: 'var(--red)' }}>{error}</p>}

              <button type="submit" className="rp-btn rp-btn-primary" disabled={submitting}>
                {submitting ? 'Confirmando...' : 'Confirmar presença'}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
