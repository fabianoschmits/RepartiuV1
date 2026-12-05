'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { browserClient } from '@/lib/supabase/browser';
import { err, notify } from '@/lib/repartiu/api';

export default function EntrarPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = browserClient();
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (signInError) {
        const msg = err(signInError.message);
        setError(msg);
        notify(msg, 'error');
        return;
      }
      notify('Bem-vindo de volta!', 'success');
      router.push('/app');
      router.refresh();
    } catch (e) {
      const msg = err(e);
      setError(msg);
      notify(msg, 'error');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: '32px 20px' }}>
      <div className="rp-card" style={{ width: '100%', maxWidth: 420, display: 'grid', gap: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <BrandLogo href="/" size="sm" />
          <Link href="/cadastro" style={{ fontSize: 14 }}>
            Criar conta
          </Link>
        </div>

        <div>
          <h1 style={{ margin: 0, fontSize: 26 }}>Entrar</h1>
          <p style={{ margin: '6px 0 0', fontSize: 14, color: 'var(--muted)' }}>
            Acesse seus encontros como organizador.
          </p>
        </div>

        <form onSubmit={onSubmit} style={{ display: 'grid', gap: 14 }}>
          <div>
            <label className="rp-label" htmlFor="email">E-mail</label>
            <input
              id="email"
              type="email"
              className="rp-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="rp-label" htmlFor="password">Senha</label>
            <input
              id="password"
              type="password"
              className="rp-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {error && <p style={{ margin: 0, fontSize: 13, color: 'var(--red)' }}>{error}</p>}

          <button type="submit" className="rp-btn rp-btn-primary" disabled={loading}>
            {loading ? 'Entrando...' : 'Entrar'}
          </button>
        </form>

        <div style={{ textAlign: 'center', fontSize: 13 }}>
          <Link href="/recuperar-senha">Esqueci minha senha</Link>
        </div>
      </div>
    </div>
  );
}
