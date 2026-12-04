'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { Copy, Check, Plus, Receipt, Users, Wallet, CalendarCheck, ClipboardList } from 'lucide-react';
import { browserClient } from '@/lib/supabase/browser';
import { formatBRL } from '@/lib/domain/format';
import { SheetModal } from '@/components/ui/SheetModal';
import { UploadBox } from '@/components/ui/UploadBox';

type EventTab = 'visao' | 'pessoas' | 'despesas' | 'rateio' | 'planejar';

export default function EventoDetalhePage() {
  const params = useParams<{ id: string }>();
  const eventId = params.id;
  const [tab, setTab] = useState<EventTab>('visao');
  const [event, setEvent] = useState<Record<string, unknown> | null>(null);
  const [participants, setParticipants] = useState<Record<string, unknown>[]>([]);
  const [expenses, setExpenses] = useState<Record<string, unknown>[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const [expenseOpen, setExpenseOpen] = useState(false);
  const [expTitle, setExpTitle] = useState('');
  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState('food');
  const [savingExp, setSavingExp] = useState(false);

  async function loadData() {
    setLoading(true);
    const supabase = browserClient();
    const [{ data: ev }, { data: parts }, { data: exps }] = await Promise.all([
      supabase.from('events').select('*').eq('id', eventId).maybeSingle(),
      supabase.from('event_participants').select('*').eq('event_id', eventId).order('created_at'),
      supabase.from('expenses').select('*').eq('event_id', eventId).order('created_at', { ascending: false }),
    ]);
    setEvent(ev);
    setParticipants(parts ?? []);
    setExpenses(exps ?? []);
    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, [eventId]);

  async function handleAddExpense(e: React.FormEvent) {
    e.preventDefault();
    const cents = Math.round(Number(expAmount.replace(',', '.')) * 100);
    if (!expTitle.trim() || !Number.isFinite(cents) || cents <= 0) return;
    setSavingExp(true);
    try {
      const supabase = browserClient();
      await supabase.rpc('add_expense_v2', {
        p_event: eventId,
        p_title: expTitle.trim(),
        p_amount_cents: cents,
        p_category: expCategory,
      });
      setExpenseOpen(false);
      setExpTitle('');
      setExpAmount('');
      await loadData();
    } finally {
      setSavingExp(false);
    }
  }

  if (loading) {
    return <div className="rp-card">Carregando evento...</div>;
  }

  if (!event) {
    return <div className="rp-card">Evento não encontrado ou sem permissão.</div>;
  }

  const inviteUrl =
    typeof window !== 'undefined' && event.invite_code
      ? `${window.location.origin}/e/${String(event.invite_code)}`
      : '';

  const totalCents = expenses.reduce((acc, item) => acc + Number(item.amount_cents ?? 0), 0);

  return (
    <div style={{ display: 'grid', gap: 18 }}>
      <div className="rp-card" style={{ display: 'grid', gap: 10 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <h1 style={{ margin: 0, fontSize: 26 }}>{String(event.title ?? 'Evento')}</h1>
          <span className="rp-badge rp-badge-wine">{String(event.status ?? 'draft')}</span>
        </div>
        {inviteUrl && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 13, color: 'var(--muted)' }}>Link do convite:</span>
            <button
              type="button"
              className="rp-btn rp-btn-secondary"
              style={{ minHeight: 34, padding: '4px 12px', fontSize: 13 }}
              onClick={() => {
                navigator.clipboard?.writeText(inviteUrl);
                setCopied(true);
                setTimeout(() => setCopied(false), 1800);
              }}
            >
              {copied ? <Check size={14} color="var(--green)" /> : <Copy size={14} />}
              {copied ? 'Copiado!' : 'Copiar link público'}
            </button>
          </div>
        )}
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {(
          [
            { id: 'visao', label: 'Visão geral', icon: CalendarCheck },
            { id: 'pessoas', label: `Pessoas (${participants.length})`, icon: Users },
            { id: 'despesas', label: `Despesas (${expenses.length})`, icon: Receipt },
            { id: 'rateio', label: 'Rateio', icon: Wallet },
            { id: 'planejar', label: 'Planejar', icon: ClipboardList },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`rp-btn ${active ? 'rp-btn-primary' : 'rp-btn-secondary'}`}
              style={{ minHeight: 38, padding: '6px 14px', fontSize: 14 }}
            >
              <Icon size={15} /> {item.label}
            </button>
          );
        })}
      </div>

      {tab === 'visao' && (
        <div className="rp-card" style={{ display: 'grid', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>Resumo</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
            <div className="rp-card-subtle">
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>Total de despesas</div>
              <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{formatBRL(totalCents)}</div>
            </div>
            <div className="rp-card-subtle">
              <div style={{ fontSize: 12, color: 'var(--muted)' }}>Confirmados</div>
              <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{participants.length}</div>
            </div>
          </div>
        </div>
      )}

      {tab === 'pessoas' && (
        <div className="rp-card" style={{ display: 'grid', gap: 10 }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>Participantes</h2>
          {participants.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>Nenhum participante confirmado ainda.</p>
          ) : (
            participants.map((p) => (
              <div key={String(p.id)} className="rp-card-subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{String(p.name)}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {p.kind === 'child' ? `Criança (${String(p.age_years ?? 0)} anos)` : 'Adulto'} • Status: {String(p.status)}
                  </div>
                </div>
                <span className="rp-badge">{Number(p.weight_bps ?? 10000) / 10000} cota</span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'despesas' && (
        <div className="rp-card" style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Despesas</h2>
            <button type="button" className="rp-btn rp-btn-primary" style={{ minHeight: 38, padding: '6px 14px' }} onClick={() => setExpenseOpen(true)}>
              <Plus size={15} /> Nova despesa
            </button>
          </div>
          {expenses.length === 0 ? (
            <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>Nenhuma despesa registrada.</p>
          ) : (
            expenses.map((ex) => (
              <div key={String(ex.id)} className="rp-card-subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{String(ex.title)}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>{String(ex.category ?? 'general')}</div>
                </div>
                <span style={{ fontWeight: 700 }}>{formatBRL(Number(ex.amount_cents ?? 0))}</span>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'rateio' && (
        <div className="rp-card" style={{ display: 'grid', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>Rateio e conferência</h2>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
            O cálculo oficial do rateio é executado no banco via RPC <code>close_rate</code> com maior resto em centavos.
          </p>
        </div>
      )}

      {tab === 'planejar' && (
        <div className="rp-card" style={{ display: 'grid', gap: 12 }}>
          <h2 style={{ margin: 0, fontSize: 20 }}>Planejamento do encontro</h2>
          <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)' }}>
            Orçamento, lista de compras, tarefas, mural de avisos e enquete de datas conectados às RPCs v2.
          </p>
        </div>
      )}

      <SheetModal open={expenseOpen} onClose={() => setExpenseOpen(false)} title="Registrar despesa">
        <form onSubmit={handleAddExpense} style={{ display: 'grid', gap: 14 }}>
          <div>
            <label className="rp-label" htmlFor="exp-title">Descrição</label>
            <input id="exp-title" className="rp-input" value={expTitle} onChange={(e) => setExpTitle(e.target.value)} required />
          </div>
          <div>
            <label className="rp-label" htmlFor="exp-val">Valor (R$)</label>
            <input id="exp-val" className="rp-input" value={expAmount} onChange={(e) => setExpAmount(e.target.value)} placeholder="120,50" required />
          </div>
          <div>
            <label className="rp-label" htmlFor="exp-cat">Categoria</label>
            <select id="exp-cat" className="rp-input" value={expCategory} onChange={(e) => setExpCategory(e.target.value)}>
              <option value="food">Comida</option>
              <option value="soft">Bebida sem álcool</option>
              <option value="alcohol">Álcool</option>
              <option value="general">Geral</option>
            </select>
          </div>
          <UploadBox label="Nota fiscal da compra" onSelect={() => {}} />
          <button type="submit" className="rp-btn rp-btn-primary" disabled={savingExp}>
            {savingExp ? 'Salvando...' : 'Salvar despesa'}
          </button>
        </form>
      </SheetModal>
    </div>
  );
}
