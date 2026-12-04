import Link from 'next/link';
import { PlusCircle, ArrowRight } from 'lucide-react';
import { userClient } from '@/lib/supabase/server';

export default async function EventosListPage() {
  const supabase = await userClient();
  const { data: events } = await supabase
    .from('events')
    .select('id, title, event_type, starts_at, status')
    .order('created_at', { ascending: false });

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <h1 style={{ margin: 0, fontSize: 26 }}>Eventos</h1>
        <Link href="/app/eventos/novo" className="rp-btn rp-btn-primary">
          <PlusCircle size={16} /> Novo evento
        </Link>
      </div>

      {!events || events.length === 0 ? (
        <div className="rp-card" style={{ color: 'var(--muted)', fontSize: 14 }}>
          Você ainda não possui eventos.
        </div>
      ) : (
        <div style={{ display: 'grid', gap: 10 }}>
          {events.map((ev) => (
            <Link
              key={ev.id}
              href={`/app/eventos/${ev.id}`}
              className="rp-card"
              style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12, color: 'var(--text)' }}
            >
              <div>
                <div style={{ fontWeight: 600 }}>{ev.title}</div>
                <div style={{ fontSize: 13, color: 'var(--muted)' }}>
                  {ev.event_type || 'Encontro'} • {ev.starts_at ? new Date(ev.starts_at).toLocaleDateString('pt-BR') : 'Sem data'}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className="rp-badge">{ev.status}</span>
                <ArrowRight size={16} color="var(--muted)" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
