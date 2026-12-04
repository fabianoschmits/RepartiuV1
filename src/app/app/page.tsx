import Link from 'next/link';
import { PlusCircle, CalendarDays, ArrowRight } from 'lucide-react';
import { userClient } from '@/lib/supabase/server';

export default async function AppHomePage() {
  const supabase = await userClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name, city, phone')
    .eq('id', user?.id ?? '')
    .maybeSingle();

  const { data: events } = await supabase
    .from('events')
    .select('id, title, event_type, starts_at, status, invite_code')
    .order('starts_at', { ascending: true })
    .limit(10);

  const profileIncomplete = !profile?.full_name || !profile?.city || !profile?.phone;

  return (
    <div style={{ display: 'grid', gap: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: 28 }}>
            Olá{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}
          </h1>
          <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted)' }}>
            Gerencie seus encontros, confirmações e rateios.
          </p>
        </div>
        <Link href="/app/eventos/novo" className="rp-btn rp-btn-primary">
          <PlusCircle size={16} /> Novo evento
        </Link>
      </div>

      {profileIncomplete && (
        <div className="rp-card" style={{ borderColor: 'var(--gold)', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <div>
            <strong>Complete seu perfil de organizador</strong>
            <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--muted)' }}>
              Nome, cidade e celular são obrigatórios antes de criar eventos.
            </p>
          </div>
          <Link href="/app/perfil" className="rp-btn rp-btn-secondary">
            Completar perfil
          </Link>
        </div>
      )}

      <section style={{ display: 'grid', gap: 12 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>Seus eventos</h2>
          <Link href="/app/eventos" style={{ fontSize: 13 }}>
            Ver todos
          </Link>
        </div>

        {!events || events.length === 0 ? (
          <div className="rp-card" style={{ textAlign: 'center', padding: '32px 20px', display: 'grid', gap: 12, justifyItems: 'center' }}>
            <CalendarDays size={28} color="var(--rose)" />
            <div>
              <strong>Nenhum evento criado ainda</strong>
              <p style={{ margin: '4px 0 0', fontSize: 14, color: 'var(--muted)' }}>
                Crie seu primeiro encontro em 3 etapas rápidas.
              </p>
            </div>
            <Link href="/app/eventos/novo" className="rp-btn rp-btn-primary">
              Criar primeiro evento
            </Link>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 10 }}>
            {events.map((ev) => (
              <Link
                key={ev.id}
                href={`/app/eventos/${ev.id}`}
                className="rp-card"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                  color: 'var(--text)',
                }}
              >
                <div>
                  <div style={{ fontWeight: 600, fontSize: 16 }}>{ev.title}</div>
                  <div style={{ fontSize: 13, color: 'var(--muted)', marginTop: 2 }}>
                    {ev.event_type || 'Encontro'} • {ev.starts_at ? new Date(ev.starts_at).toLocaleDateString('pt-BR') : 'Data a definir'}
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span className="rp-badge rp-badge-wine">{ev.status}</span>
                  <ArrowRight size={16} color="var(--muted)" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
