'use client';

import { useState } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { browserClient } from '@/lib/supabase/browser';

export default function RecuperarSenhaPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = browserClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/entrar`,
      });
      if (resetError) {
        setError(resetError.message);
        return;
      }
      setSent(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao enviar recuperação.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={{ minHeight: '100dvh', display: 'grid', placeItems: 'center', padding: '32px 20px' }}>
      <div className="rp-card" style={{ width: '100%', maxWidth: 420, display: 'grid', gap: 18 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <BrandLogo href="/" size="sm" />
          <Link href="/entrar" style={{ fontSize: 14 }}>
            Voltar ao login
          </Link>
        </div>

        <h1 style={{ margin: 0, fontSize: 26 }}>Recuperar senha</h1>

        {sent ? (
          <p style={{ margin: 0, color: 'var(--green)', fontSize: 14 }}>
            Se o e-mail estiver cadastrado, enviamos instruções para redefinir sua senha.
          </p>
        ) : (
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
            {error && <p style={{ margin: 0, fontSize: 13, color: 'var(--red)' }}>{error}</p>}
            <button type="submit" className="rp-btn rp-btn-primary" disabled={loading}>
              {loading ? 'Enviando...' : 'Enviar link de recuperação'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
