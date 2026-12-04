'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Copy, Check, Receipt, Users, Wallet, CalendarCheck } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { formatBRL } from '@/lib/domain/format';

type DemoTab = 'visao' | 'pessoas' | 'despesas' | 'rateio';

const DEMO_EVENT = {
  title: 'Churrasco na Laje',
  date: 'Sáb, 18 Out • 13:00',
  place: 'Rua Harmonia, 420 — Vila Madalena',
  pix: 'marina@exemplo.com.br',
  receiver: 'Marina Costa',
  participants: [
    { id: '1', name: 'Marina Costa (Recebedora)', quota: 1, eats: true, soft: true, alcohol: true, paidCents: 11850, dueCents: 11850 },
    { id: '2', name: 'Rafael + Lucas (8 anos)', quota: 1.5, eats: true, soft: true, alcohol: true, paidCents: 34200, dueCents: 15300 },
    { id: '3', name: 'Ana Paula', quota: 1, eats: true, soft: true, alcohol: false, paidCents: 0, dueCents: 7200 },
    { id: '4', name: 'Bruno Lima', quota: 1, eats: true, soft: true, alcohol: true, paidCents: 0, dueCents: 11850 },
  ],
  expenses: [
    { id: 'e1', title: 'Picanha e linguiça (Açougue)', payer: 'Rafael', category: 'Comida', amountCents: 26000 },
    { id: 'e2', title: 'Cerveja artesanal', payer: 'Rafael', category: 'Álcool', amountCents: 8200 },
    { id: 'e3', title: 'Refrigerantes e gelo', payer: 'Marina Costa', category: 'Sem álcool', amountCents: 12000 },
  ],
};

export default function DemoPage() {
  const [tab, setTab] = useState<DemoTab>('visao');
  const [copied, setCopied] = useState(false);

  const totalCents = DEMO_EVENT.expenses.reduce((acc, e) => acc + e.amountCents, 0);

  return (
    <div style={{ minHeight: '100dvh', background: 'var(--bg)', paddingBottom: 48 }}>
      <header style={{ borderBottom: '1px solid var(--line)', background: 'var(--panel)' }}>
        <div className="rp-container" style={{ height: 62, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <BrandLogo href="/" size="sm" />
          <span className="rp-badge rp-badge-gold">Modo demonstração (dados fictícios)</span>
        </div>
      </header>

      <main className="rp-container" style={{ paddingTop: 24, display: 'grid', gap: 18, maxWidth: 760 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
          <Link href="/" className="rp-btn rp-btn-ghost" style={{ paddingLeft: 0 }}>
            <ArrowLeft size={16} /> Voltar para início
          </Link>
          <Link href="/cadastro" className="rp-btn rp-btn-primary">
            Criar meu evento real
          </Link>
        </div>

        <div className="rp-card" style={{ display: 'grid', gap: 8 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
            <h1 style={{ margin: 0, fontSize: 26 }}>{DEMO_EVENT.title}</h1>
            <span className="rp-badge rp-badge-wine">Rateio fechado</span>
          </div>
          <p style={{ margin: 0, color: 'var(--muted)', fontSize: 14 }}>
            {DEMO_EVENT.date} • {DEMO_EVENT.place}
          </p>
        </div>

        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {(
            [
              { id: 'visao', label: 'Visão geral', icon: CalendarCheck },
              { id: 'pessoas', label: 'Pessoas', icon: Users },
              { id: 'despesas', label: 'Despesas', icon: Receipt },
              { id: 'rateio', label: 'Rateio & Pix', icon: Wallet },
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
            <h2 style={{ margin: 0, fontSize: 20 }}>Resumo do encontro</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 10 }}>
              <div className="rp-card-subtle">
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Total de despesas</div>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>{formatBRL(totalCents)}</div>
              </div>
              <div className="rp-card-subtle">
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Participantes</div>
                <div style={{ fontSize: 20, fontWeight: 700, marginTop: 4 }}>5 pessoas (4,5 cotas)</div>
              </div>
              <div className="rp-card-subtle">
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Recebedor</div>
                <div style={{ fontSize: 16, fontWeight: 600, marginTop: 6 }}>{DEMO_EVENT.receiver}</div>
              </div>
            </div>
          </div>
        )}

        {tab === 'pessoas' && (
          <div className="rp-card" style={{ display: 'grid', gap: 10 }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Participantes e consumo</h2>
            {DEMO_EVENT.participants.map((p) => (
              <div key={p.id} className="rp-card-subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{p.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    {p.eats ? 'Comida ' : ''}
                    {p.soft ? '• Sem álcool ' : ''}
                    {p.alcohol ? '• Álcool' : ''}
                  </div>
                </div>
                <span className="rp-badge">{p.quota} cota</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'despesas' && (
          <div className="rp-card" style={{ display: 'grid', gap: 10 }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Despesas registradas</h2>
            {DEMO_EVENT.expenses.map((e) => (
              <div key={e.id} className="rp-card-subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                <div>
                  <div style={{ fontWeight: 600 }}>{e.title}</div>
                  <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                    Pagador: {e.payer} • {e.category}
                  </div>
                </div>
                <span style={{ fontWeight: 700 }}>{formatBRL(e.amountCents)}</span>
              </div>
            ))}
          </div>
        )}

        {tab === 'rateio' && (
          <div className="rp-card" style={{ display: 'grid', gap: 12 }}>
            <h2 style={{ margin: 0, fontSize: 20 }}>Rateio e chave Pix</h2>
            <div className="rp-card-subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: 12, color: 'var(--muted)' }}>Chave Pix ({DEMO_EVENT.receiver})</div>
                <div style={{ fontWeight: 600 }}>{DEMO_EVENT.pix}</div>
              </div>
              <button
                type="button"
                className="rp-btn rp-btn-secondary"
                style={{ minHeight: 38, padding: '6px 12px' }}
                onClick={() => {
                  navigator.clipboard?.writeText(DEMO_EVENT.pix);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                }}
              >
                {copied ? <Check size={15} color="var(--green)" /> : <Copy size={15} />}
                {copied ? 'Copiado' : 'Copiar Pix'}
              </button>
            </div>

            {DEMO_EVENT.participants.map((p) => {
              const net = p.dueCents - p.paidCents;
              return (
                <div key={p.id} className="rp-card-subtle" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
                  <div>
                    <div style={{ fontWeight: 600 }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: 'var(--muted)' }}>
                      Cota: {formatBRL(p.dueCents)} • Adiantado/Pago: {formatBRL(p.paidCents)}
                    </div>
                  </div>
                  <span className={`rp-badge ${net > 0 ? 'rp-badge-gold' : net < 0 ? 'rp-badge-green' : 'rp-badge-wine'}`}>
                    {net > 0 ? `Pagar ${formatBRL(net)}` : net < 0 ? `Crédito ${formatBRL(-net)}` : 'Quitado'}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
