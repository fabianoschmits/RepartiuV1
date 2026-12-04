'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { browserClient } from '@/lib/supabase/browser';
import { formatPhone, phoneDigits, validMobile } from '@/lib/domain/format';

export default function PerfilPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [phone, setPhone] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    const supabase = browserClient();
    supabase.auth.getUser().then(async ({ data: { user } }) => {
      if (!user) return;
      const { data } = await supabase
        .from('profiles')
        .select('full_name, city, phone')
        .eq('id', user.id)
        .maybeSingle();
      if (data) {
        setName(data.full_name ?? '');
        setCity(data.city ?? '');
        setPhone(data.phone ? formatPhone(data.phone) : '');
      }
      setLoading(false);
    });
  }, []);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setMsg(null);
    if (!validMobile(phone)) {
      setMsg('Celular inválido. Use (XX) 9XXXX-XXXX.');
      return;
    }
    setSaving(true);
    try {
      const supabase = browserClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      const { error } = await supabase.from('profiles').upsert({
        id: user.id,
        full_name: name.trim(),
        city: city.trim(),
        phone: phoneDigits(phone),
      });
      if (error) {
        setMsg(error.message);
      } else {
        setMsg('Perfil atualizado.');
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  async function onLogout() {
    const supabase = browserClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <div style={{ display: 'grid', gap: 18, maxWidth: 520 }}>
      <h1 style={{ margin: 0, fontSize: 26 }}>Seu perfil</h1>

      {loading ? (
        <div className="rp-card">Carregando...</div>
      ) : (
        <form onSubmit={onSave} className="rp-card" style={{ display: 'grid', gap: 14 }}>
          <div>
            <label className="rp-label" htmlFor="p-name">Nome completo</label>
            <input id="p-name" className="rp-input" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className="rp-label" htmlFor="p-city">Cidade</label>
            <input id="p-city" className="rp-input" value={city} onChange={(e) => setCity(e.target.value)} required />
          </div>
          <div>
            <label className="rp-label" htmlFor="p-phone">Celular / WhatsApp</label>
            <input
              id="p-phone"
              type="tel"
              className="rp-input"
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              required
            />
          </div>

          {msg && <p style={{ margin: 0, fontSize: 13, color: 'var(--rose)' }}>{msg}</p>}

          <div style={{ display: 'flex', gap: 10, justifyContent: 'space-between', flexWrap: 'wrap' }}>
            <button type="submit" className="rp-btn rp-btn-primary" disabled={saving}>
              {saving ? 'Salvando...' : 'Salvar perfil'}
            </button>
            <button type="button" className="rp-btn rp-btn-secondary" onClick={onLogout}>
              Sair da conta
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
