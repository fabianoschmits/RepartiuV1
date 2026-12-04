import Link from 'next/link';
import { ArrowRight, CalendarCheck, Receipt, ShieldCheck, Smartphone, Users, Wallet } from 'lucide-react';
import { BrandLogo } from '@/components/ui/BrandLogo';
import { IphoneTour } from '@/components/landing/IphoneTour';

const FEATURES = [
  {
    icon: Users,
    title: 'Convidados sem conta',
    desc: 'Um único link público para confirmar presença, informar consumo e acompanhantes com idades.',
  },
  {
    icon: Receipt,
    title: 'Notas e gastos reais',
    desc: 'Registre compras em centavos exatos, revise itens da nota fiscal e divida por categoria.',
  },
  {
    icon: Wallet,
    title: 'Rateio exato e Pix direto',
    desc: 'Maior resto determinístico no banco, sem cobrança de álcool para quem não bebe e Pix direto ao recebedor.',
  },
  {
    icon: CalendarCheck,
    title: 'Planejamento completo',
    desc: 'Orçamento, lista de compras, tarefas, mural de avisos, enquete de datas e grupos recorrentes.',
  },
  {
    icon: ShieldCheck,
    title: 'Privacidade por padrão',
    desc: 'Nenhum dado de terceiros ou chave Pix exposto no convite público. Acesso individual por cookie seguro.',
  },
  {
    icon: Smartphone,
    title: 'Feito para o celular',
    desc: 'Navegação rápida, modais estilo iPhone, lembretes no WhatsApp e exportação de resumo.',
  },
];

const EVENT_TYPES = [
  'Churrasco',
  'Jantar em casa',
  'Aniversário',
  'Viagem de fim de semana',
  'Happy hour',
  'Confraternização',
];

export default function LandingPage() {
  return (
    <div style={{ minHeight: '100dvh', background: 'var(--bg)' }}>
      {/* Header */}
      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 40,
          background: 'rgba(16, 14, 16, 0.88)',
          backdropFilter: 'blur(12px)',
          borderBottom: '1px solid var(--line)',
        }}
      >
        <div
          className="rp-container"
          style={{
            height: 66,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <BrandLogo href="/" size="md" />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <Link href="/entrar" className="rp-btn rp-btn-ghost" style={{ padding: '8px 14px' }}>
              Entrar
            </Link>
            <Link href="/cadastro" className="rp-btn rp-btn-primary" style={{ padding: '8px 16px' }}>
              Criar conta
            </Link>
          </div>
        </div>
      </header>

      <main className="rp-container" style={{ paddingTop: 48, paddingBottom: 72, display: 'grid', gap: 72 }}>
        {/* Hero */}
        <section style={{ textAlign: 'center', maxWidth: 720, margin: '0 auto', display: 'grid', gap: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'center' }}>
            <span className="rp-badge rp-badge-wine">Bons momentos. Contas leves.</span>
          </div>
          <h1 style={{ margin: 0, fontSize: 'clamp(34px, 6vw, 54px)', lineHeight: 1.08 }}>
            Organize encontros entre amigos sem dor de cabeça no rateio.
          </h1>
          <p style={{ margin: 0, fontSize: 18, color: 'var(--muted)', lineHeight: 1.6 }}>
            Confirmações sem exigir conta dos convidados, divisão justa por consumo e idade,
            Pix direto para o recebedor e conferência transparente.
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap', paddingTop: 6 }}>
            <Link href="/cadastro" className="rp-btn rp-btn-primary">
              Criar conta de organizador <ArrowRight size={16} />
            </Link>
            <Link href="/demo" className="rp-btn rp-btn-secondary">
              Explorar demonstração
            </Link>
          </div>
        </section>

        {/* Event types */}
        <section style={{ display: 'grid', gap: 16, justifyItems: 'center' }}>
          <span style={{ fontSize: 13, color: 'var(--muted)', fontWeight: 600, letterSpacing: '0.04em' }}>
            IDEAL PARA
          </span>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            {EVENT_TYPES.map((type) => (
              <span key={type} className="rp-badge">
                {type}
              </span>
            ))}
          </div>
        </section>

        {/* Interactive 15-step iPhone Tour */}
        <section style={{ display: 'grid', gap: 28 }}>
          <div style={{ textAlign: 'center', maxWidth: 600, margin: '0 auto' }}>
            <h2 style={{ margin: 0, fontSize: 'clamp(26px, 4vw, 36px)' }}>
              Do convite ao acerto final em 15 etapas
            </h2>
            <p style={{ margin: '10px 0 0', color: 'var(--muted)' }}>
              Navegue pelo fluxo completo diretamente no aparelho abaixo.
            </p>
          </div>
          <IphoneTour />
        </section>

        {/* Features */}
        <section style={{ display: 'grid', gap: 24 }}>
          <div style={{ textAlign: 'center', maxWidth: 560, margin: '0 auto' }}>
            <h2 style={{ margin: 0, fontSize: 'clamp(24px, 4vw, 32px)' }}>
              Tudo o que o encontro precisa, sem excessos
            </h2>
          </div>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: 16,
            }}
          >
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="rp-card" style={{ display: 'grid', gap: 10, alignContent: 'start' }}>
                  <div
                    style={{
                      width: 38,
                      height: 38,
                      borderRadius: 10,
                      background: 'rgba(135, 52, 78, 0.2)',
                      display: 'grid',
                      placeItems: 'center',
                      color: 'var(--rose)',
                    }}
                  >
                    <Icon size={18} />
                  </div>
                  <h3 style={{ margin: 0, fontSize: 18 }}>{f.title}</h3>
                  <p style={{ margin: 0, fontSize: 14, color: 'var(--muted)', lineHeight: 1.55 }}>{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer style={{ borderTop: '1px solid var(--line)', padding: '28px 20px', textAlign: 'center', color: 'var(--muted)', fontSize: 13 }}>
        Repartiu — repartiu.com.br • Transferências Pix diretas entre pessoas, sem intermediação financeira.
      </footer>
    </div>
  );
}
