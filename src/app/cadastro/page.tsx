'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { browserClient } from '@/lib/supabase/browser';
import { formatPhone, phoneDigits, validMobile } from '@/lib/domain/format';

function passwordStrength(pw: string): { label: string; color: string; width: string } {
  if (pw.length < 6) return { label: 'Mínimo 6 caracteres', color: 'var(--red)', width: '20%' };
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { label: 'Fraca', color: 'var(--red)', width: '35%' };
  if (score === 2) return { label: 'Razoável', color: 'var(--gold)', width: '60%' };
  if (score === 3) return { label: 'Boa', color: 'var(--rose)', width: '82%' };
  return { label: 'Forte', color: 'var(--green)', width: '100%' };
}

export default function CadastroPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const strength = passwordStrength(password);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!name.trim() || !city.trim() || !email.trim()) {
      setError('Preencha nome, cidade e e-mail.');
      return;
    }
    if (!validMobile(phone)) {
      setError('Informe um celular brasileiro válido no formato (XX) 9XXXX-XXXX.');
      return;
    }
    if (password.length < 6) {
      setError('A senha deve ter pelo menos 6 caracteres.');
      return;
    }

    setLoading(true);
    try {
      const supabase = browserClient();
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim(),
            city: city.trim(),
            phone: phoneDigits(phone),
          },
        },
      });

      if (signUpError) {
        setError(signUpError.message);
        return;
      }

      if (data.user) {
        const { error: profileError } = await supabase.from('profiles').upsert({
          id: data.user.id,
          full_name: name.trim(),
          city: city.trim(),
          phone: phoneDigits(phone),
        });
        if (profileError) {
          router.push('/app/perfil?completar=1');
          return;
        }
      }

      router.push('/app');
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar conta.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: '32px 20px' }}>
      <div className="rp-card" style={{ width: '100%', maxWidth: 440, display: 'grid', gap: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <BrandLogo href="/" size="sm" />
          <Link href="/entrar" style={{ fontSize: 14 }}>
            Já tenho conta
          </Link>
        </div>

        <div>
          <h1 style={{ margin: 0, fontSize: 26 }}>Criar conta de organizador</h1>
          <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' }}>
            Convidados não precisam criar conta para confirmar presença.
          </p>
        </div>

        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 14 }}>
          <div>
            <label className="rp-label" htmlFor="name">Nome completo</label>
            <input
              id="name"
              className="rp-input"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Seu nome"
              required
            />
          </div>

          <div>
            <label className="rp-label" htmlFor="city">Cidade</label>
            <input
              id="city"
              className="rp-input"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Ex.: São Paulo"
              required
            />
          </div>

          <div>
            <label className="rp-label" htmlFor="phone">Celular / WhatsApp</label>
            <input
              id="phone"
              type="tel"
              className="rp-input"
              value={phone}
              onChange={(e) => setPhone(formatPhone(e.target.value))}
              placeholder="(11) 99999-9999"
              required
            />
          </div>

          <div>
            <label className="rp-label" htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              className="rp-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@exemplo.com"
              required
            />
          </div>

          <div>
            <label className="rp-label" htmlFor="password">Senha (mínimo 6 caracteres)</label>
            <input
              id="password"
              type="password"
              className="rp-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              minLength={6}
              required
            />
            {password.length > 0 && (
              <div style={{ marginTop: 8, display: 'grid', gap: 4 }}>
                <div style={{ height: 4, borderRadius: 999, background: 'var(--line)', overflow: 'hidden' }}>
                  <div style={{ width: strength.width, height: '100%', background: strength.color, transition: 'width 0.2s ease' }} />
                </div>
                <span style={{ fontSize: 12, color: strength.color }}>Força da senha: {strength.label}</span>
              </div>
            )}
          </div>

          {error && <p style={{ margin: 0, fontSize: 13, color: 'var(--red)' }}>{error}</p>}

          <button type="submit" className="rp-btn rp-btn-primary" disabled={loading}>
            {loading ? 'Criando conta...' : 'Criar conta e entrar'}
          </button>
        </form>
      </div>
    </div>
  );
}
