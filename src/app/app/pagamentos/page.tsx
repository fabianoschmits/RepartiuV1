import Link from 'next/link';
import { userClient } from '@/lib/supabase/server';

export default async function PagamentosPage() {
  const supabase = await userClient();
  const { data: events } = await supabase
    .from('events')
    .select('id, title, status')
    .in('status', ['closed', 'ended', 'live'])
    .order('starts_at', { ascending: false });

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <h1 style={{ margin: 0, fontSize: 26 }}>Acertos e pagamentos</h1>
      <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
        Selecione um evento para conferir comprovantes, registrar recebimentos e enviar lembretes no WhatsApp.
      </p>

      {!events || events.length === 0 ? (
        <div className="rp-card" style={{ fontSize: 14, color: 'var(--muted)' }}>
          Nenhum evento em fase de acerto no momento.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {events.map((ev) => (
            <Link
              key={ev.id}
              href={`/app/eventos/${ev.id}?tab=rateio`}
              className="rp-card"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'var(--text)' }}
            >
              <span style={{ fontWeight: 600 }}>{ev.title}</span>
              <span className="rp-badge rp-badge-wine">{ev.status}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
