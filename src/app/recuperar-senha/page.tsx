'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { browserClient } from '@/lib/supabase/browser';
import { err, notify } from '@/lib/repartiu/api';

export default function RecuperarSenhaPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [sent, setSent] = useState(false);
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const supabase = browserClient();
    if (typeof window !== 'undefined' && window.location.search.includes('etapa=nova')) {
      setRecoveryMode(true);
    }
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') {
        setRecoveryMode(true);
      }
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function onRequestReset(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const supabase = browserClient();
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${window.location.origin}/recuperar-senha?etapa=nova`,
      });
      if (resetError) {
        const msg = err(resetError.message);
        setError(msg);
        notify(msg, 'error');
        return;
      }
      setSent(true);
      notify('Link de recuperação enviado por e-mail.', 'success');
    } catch (e) {
      const msg = err(e);
      setError(msg);
      notify(msg, 'error');
    } finally {
      setLoading(false);
    }
  }

  async function onUpdatePassword(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (newPassword.length < 6) {
      setError('A nova senha deve ter pelo menos 6 caracteres.');
      return;
    }
    setLoading(true);
    try {
      const supabase = browserClient();
      const { error: updateError } = await supabase.auth.updateUser({ password: newPassword });
      if (updateError) {
        const msg = err(updateError.message);
        setError(msg);
        notify(msg, 'error');
        return;
      }
      setDone(true);
      notify('Senha atualizada com sucesso!', 'success');
      setTimeout(() => {
        router.push('/app');
        router.refresh();
      }, 1200);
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
          <Link href="/entrar" style={{ fontSize: 14 }}>
            Voltar ao login
          </Link>
        </div>

        <h1 style={{ margin: 0, fontSize: 26 }}>
          {recoveryMode ? 'Definir nova senha' : 'Recuperar senha'}
        </h1>

        {done ? (
          <p style={{ margin: 0, color: 'var(--green)', fontSize: 14 }}>
            Senha atualizada com sucesso! Redirecionando...
          </p>
        ) : recoveryMode ? (
          <form onSubmit={onUpdatePassword} style={{ display: 'grid', gap: 14 }}>
            <div>
              <label className="rp-label" htmlFor="new-pw">Nova senha (mínimo 6 caracteres)</label>
              <input
                id="new-pw"
                type="password"
                className="rp-input"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                minLength={6}
                required
              />
            </div>
            {error && <p style={{ margin: 0, fontSize: 13, color: 'var(--red)' }}>{error}</p>}
            <button type="submit" className="rp-btn rp-btn-primary" disabled={loading}>
              {loading ? 'Salvando...' : 'Salvar nova senha'}
            </button>
          </form>
        ) : sent ? (
          <p style={{ margin: 0, color: 'var(--green)', fontSize: 14 }}>
            Se o e-mail estiver cadastrado, enviamos instruções para redefinir sua senha.
          </p>
        ) : (
          <form onSubmit={onRequestReset} style={{ display: 'grid', gap: 14 }}>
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
