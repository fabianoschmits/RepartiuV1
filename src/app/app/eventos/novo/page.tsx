'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { browserClient } from '@/lib/supabase/browser';
import { UploadBox } from '@/components/ui/UploadBox';

export default function NovoEventoPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [title, setTitle] = useState('');
  const [eventType, setEventType] = useState('Churrasco');
  const [startsAt, setStartsAt] = useState('');
  const [placeName, setPlaceName] = useState('');
  const [address, setAddress] = useState('');
  const [freeAge, setFreeAge] = useState('5');
  const [halfAge, setHalfAge] = useState('12');
  const [capacity, setCapacity] = useState('24');
  const [rateMode, setRateMode] = useState<'real' | 'fixed' | 'advance'>('real');
  const [pixKey, setPixKey] = useState('');
  const [receiverName, setReceiverName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onCreate(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const supabase = browserClient();
      const { data: eventId, error: rpcError } = await supabase.rpc('create_event', {
        p_title: title.trim(),
        p_event_type: eventType,
        p_starts_at: startsAt ? new Date(startsAt).toISOString() : null,
        p_place_name: placeName.trim() || null,
        p_address: address.trim() || null,
      });

      if (rpcError) {
        setError(rpcError.message);
        return;
      }

      if (eventId) {
        await supabase.rpc('update_event_rules', {
          p_event: eventId,
          p_rules: {
            free_age: Number(freeAge),
            half_age: Number(halfAge),
            capacity: Number(capacity) || null,
            rate_mode: rateMode,
            allow_companions: true,
            allow_waitlist: true,
          },
          p_host: {
            joins: true,
            eats: true,
            drinks_soft: true,
            drinks_alcohol: true,
          },
        });
        router.push(`/app/eventos/${eventId}`);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar evento.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div style={{ display: 'grid', gap: 18, maxWidth: 620 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: 26 }}>Novo evento</h1>
        <span className="rp-badge rp-badge-wine">Etapa {step} de 3</span>
      </div>

      <form onSubmit={onCreate} className="rp-card" style={{ display: 'grid', gap: 16 }}>
        {step === 1 && (
          <>
            <div>
              <label className="rp-label" htmlFor="ev-title">Nome do encontro</label>
              <input
                id="ev-title"
                className="rp-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex.: Churrasco na Laje"
                required
              />
            </div>

            <div>
              <label className="rp-label" htmlFor="ev-type">Tipo</label>
              <select
                id="ev-type"
                className="rp-input"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
              >
                <option value="Churrasco">Churrasco</option>
                <option value="Jantar">Jantar em casa</option>
                <option value="Aniversário">Aniversário</option>
                <option value="Viagem">Viagem</option>
                <option value="Happy hour">Happy hour</option>
              </select>
            </div>

            <div>
              <label className="rp-label" htmlFor="ev-date">Data e hora</label>
              <input
                id="ev-date"
                type="datetime-local"
                className="rp-input"
                value={startsAt}
                onChange={(e) => setStartsAt(e.target.value)}
              />
            </div>

            <div>
              <label className="rp-label" htmlFor="ev-place">Nome do local</label>
              <input
                id="ev-place"
                className="rp-input"
                value={placeName}
                onChange={(e) => setPlaceName(e.target.value)}
                placeholder="Ex.: Casa do Rafael"
              />
            </div>

            <div>
              <label className="rp-label" htmlFor="ev-addr">Endereço</label>
              <input
                id="ev-addr"
                className="rp-input"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Rua, número e bairro"
              />
            </div>

            <UploadBox label="Capa do evento" onSelect={() => {}} />

            <button
              type="button"
              className="rp-btn rp-btn-primary"
              onClick={() => {
                if (!title.trim()) {
                  setError('Informe o nome do evento.');
                  return;
                }
                setError(null);
                setStep(2);
              }}
            >
              Continuar para regras
            </button>
          </>
        )}

        {step === 2 && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
              <div>
                <label className="rp-label" htmlFor="ev-free">Isento até (anos)</label>
                <input
                  id="ev-free"
                  type="number"
                  className="rp-input"
                  value={freeAge}
                  onChange={(e) => setFreeAge(e.target.value)}
                  min={-1}
                  max={17}
                />
              </div>
              <div>
                <label className="rp-label" htmlFor="ev-half">Meia cota até (anos)</label>
                <input
                  id="ev-half"
                  type="number"
                  className="rp-input"
                  value={halfAge}
                  onChange={(e) => setHalfAge(e.target.value)}
                  min={-1}
                  max={17}
                />
              </div>
            </div>

            <div>
              <label className="rp-label" htmlFor="ev-cap">Capacidade máxima</label>
              <input
                id="ev-cap"
                type="number"
                className="rp-input"
                value={capacity}
                onChange={(e) => setCapacity(e.target.value)}
                min={1}
              />
            </div>

            <div>
              <label className="rp-label" htmlFor="ev-mode">Modalidade do rateio</label>
              <select
                id="ev-mode"
                className="rp-input"
                value={rateMode}
                onChange={(e) => setRateMode(e.target.value as 'real' | 'fixed' | 'advance')}
              >
                <option value="real">Rateio real por consumo</option>
                <option value="fixed">Parcela fixa por grupo</option>
                <option value="advance">Adiantamento + ajuste real</option>
              </select>
            </div>

            <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between' }}>
              <button type="button" className="rp-btn rp-btn-secondary" onClick={() => setStep(1)}>
                Voltar
              </button>
              <button type="button" className="rp-btn rp-btn-primary" onClick={() => setStep(3)}>
                Continuar para recebedor
              </button>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <div>
              <label className="rp-label" htmlFor="ev-rec">Nome do recebedor</label>
              <input
                id="ev-rec"
                className="rp-input"
                value={receiverName}
                onChange={(e) => setReceiverName(e.target.value)}
                placeholder="Quem vai receber o Pix"
              />
            </div>

            <div>
              <label className="rp-label" htmlFor="ev-pix">Chave Pix</label>
              <input
                id="ev-pix"
                className="rp-input"
                value={pixKey}
                onChange={(e) => setPixKey(e.target.value)}
                placeholder="CPF, e-mail, celular ou chave aleatória"
              />
            </div>

            {error && <p style={{ margin: 0, fontSize: 13, color: 'var(--red)' }}>{error}</p>}

            <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between' }}>
              <button type="button" className="rp-btn rp-btn-secondary" onClick={() => setStep(2)}>
                Voltar
              </button>
              <button type="submit" className="rp-btn rp-btn-primary" disabled={saving}>
                {saving ? 'Salvando...' : 'Criar evento'}
              </button>
            </div>
          </>
        )}
      </form>
    </div>
  );
}
