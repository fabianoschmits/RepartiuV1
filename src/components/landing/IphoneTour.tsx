'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  ChevronLeft,
  ChevronRight,
  Check,
  MapPin,
  Receipt,
  Sparkles,
  Copy,
  ShieldCheck,
  Users,
} from 'lucide-react';

interface TourStep {
  id: string;
  title: string;
  caption: string;
  screenTitle: string;
  badge: string;
  highlight: string;
  rows: { label: string; value: string; tone?: 'wine' | 'green' | 'gold' }[];
}

const TOUR_STEPS: TourStep[] = [
  {
    id: 'criacao',
    title: 'Criação',
    caption: '1. Crie o encontro em 3 etapas: nome, tipo, data, capa e local no mapa.',
    screenTitle: 'Churrasco na Laje',
    badge: 'Rascunho',
    highlight: 'Sáb, 18 Out • 13:00 • Vila Madalena',
    rows: [
      { label: 'Tipo', value: 'Churrasco entre amigos' },
      { label: 'Local', value: 'Rua Harmonia, 420 (Pin no mapa)' },
      { label: 'Prazo RSVP', value: '16 Out às 20:00' },
    ],
  },
  {
    id: 'regras',
    title: 'Regras e idades',
    caption: '2. Defina faixas etárias (0–5 isento, 6–12 meia, 13+ inteira) e capacidade.',
    screenTitle: 'Regras e Idades',
    badge: 'Configuração',
    highlight: '0–5 anos isento • 6–12 meia • 13+ inteira',
    rows: [
      { label: 'Capacidade máxima', value: '24 pessoas (com fila de espera)' },
      { label: 'Acompanhantes', value: 'Permitidos por grupo' },
      { label: 'Modalidade', value: 'Rateio real por consumo' },
    ],
  },
  {
    id: 'recebedor',
    title: 'Recebedor',
    caption: '3. Escolha quem recebe o Pix (você ou um recebedor delegado).',
    screenTitle: 'Recebedor do Evento',
    badge: 'Financeiro',
    highlight: 'Chave Pix configurada para acerto direto',
    rows: [
      { label: 'Recebedor', value: 'Marina Costa (Delegada)' },
      { label: 'Chave Pix', value: 'marina@exemplo.com.br', tone: 'gold' },
      { label: 'Permissão', value: 'Confere comprovantes sem editar evento' },
    ],
  },
  {
    id: 'convite',
    title: 'Convite',
    caption: '4. Compartilhe um único link público — convidados não precisam criar conta.',
    screenTitle: 'Você foi convidado!',
    badge: 'Convite público',
    highlight: 'repartiu.com.br/e/churras-laje',
    rows: [
      { label: 'Confirmados', value: '14 de 24 vagas' },
      { label: 'Privacidade', value: 'Sem lista de nomes ou Pix expostos' },
      { label: 'Mapa', value: 'Abrir no Waze, Google ou Apple Maps' },
    ],
  },
  {
    id: 'rsvp',
    title: 'RSVP',
    caption: '5. O convidado informa nome, WhatsApp, consumo e acompanhantes com idades.',
    screenTitle: 'Confirmar Presença',
    badge: 'Sem conta',
    highlight: 'Rafael + 1 criança (8 anos, meia cota)',
    rows: [
      { label: 'Rafael (Adulto)', value: 'Comida + Álcool', tone: 'wine' },
      { label: 'Lucas (8 anos)', value: 'Comida + Sem álcool (Meia)', tone: 'gold' },
      { label: 'Sessão', value: 'Cookie seguro emitido no aparelho', tone: 'green' },
    ],
  },
  {
    id: 'pessoas',
    title: 'Pessoas',
    caption: '6. Acompanhe confirmados, fila de espera, grupos familiares e desistências.',
    screenTitle: 'Pessoas (16/24)',
    badge: 'Em tempo real',
    highlight: '14 adultos • 2 crianças • 1 na espera',
    rows: [
      { label: 'Grupo Rafael', value: '1,5 cota (1 inteira + 1 meia)' },
      { label: 'Grupo Ana', value: '2,0 cotas (2 adultos)' },
      { label: 'Pedro', value: 'Lista de espera (aguardando vaga)', tone: 'gold' },
    ],
  },
  {
    id: 'planejamento',
    title: 'Planejamento',
    caption: '7. Organize orçamento, lista de compras, tarefas, mural e enquete de datas.',
    screenTitle: 'Planejar Encontro',
    badge: 'Colaborativo',
    highlight: 'Lista de compras e tarefas atribuídas',
    rows: [
      { label: 'Carvão e gelo', value: 'Tarefa de Bruno (Pendente)' },
      { label: 'Picanha 4 kg', value: 'Estimado R$ 280,00' },
      { label: 'Mural', value: '“Levem roupa de banho!”' },
    ],
  },
  {
    id: 'upload-nota',
    title: 'Upload de nota',
    caption: '8. Envie a Nota fiscal da compra com preview seguro e armazenamento privado.',
    screenTitle: 'Registrar Compra',
    badge: 'Bucket privado',
    highlight: 'Nota fiscal da compra anexada (1,2 MB)',
    rows: [
      { label: 'Pagador', value: 'Rafael (Adiantamento)' },
      { label: 'Arquivo', value: 'nota-acougue-18out.webp', tone: 'green' },
      { label: 'Extração', value: 'Revisão manual obrigatória' },
    ],
  },
  {
    id: 'revisao-produtos',
    title: 'Revisão de produtos',
    caption: '9. Revise itens, quantidades, descontos e regra de divisão por categoria.',
    screenTitle: 'Revisar Itens da Nota',
    badge: 'Sem duplicidade',
    highlight: '3 itens conferidos • Total R$ 342,00',
    rows: [
      { label: 'Picanha + Linguiça', value: 'Comida • R$ 260,00' },
      { label: 'Cerveja Artesanal', value: 'Álcool • R$ 64,00', tone: 'wine' },
      { label: 'Refrigerante 2L', value: 'Sem álcool • R$ 18,00' },
    ],
  },
  {
    id: 'gasto-extra',
    title: 'Gasto extra',
    caption: '10. Lance gastos extras ou estornos com justificativa e nova versão do rateio.',
    screenTitle: 'Gasto Extra Pós-Fechamento',
    badge: 'Versão 2',
    highlight: 'Gelo extra R$ 36,00 — Justificativa salva',
    rows: [
      { label: 'Motivo', value: 'Reposição de gelo às 17h' },
      { label: 'Histórico', value: 'Pagamentos anteriores preservados', tone: 'green' },
      { label: 'Divisão', value: 'Todos os presentes (exceto isentos)' },
    ],
  },
  {
    id: 'rateio',
    title: 'Rateio',
    caption: '11. Cálculo exato em centavos no banco (maior resto), respeitando cotas e consumo.',
    screenTitle: 'Rateio Fechado (v2)',
    badge: 'Centavos exatos',
    highlight: 'Total R$ 378,00 • Diferença de R$ 0,00',
    rows: [
      { label: 'Quem não bebe álcool', value: 'Não paga cerveja', tone: 'green' },
      { label: 'Criança 6–12 anos', value: 'Meia cota em comida/refri', tone: 'gold' },
      { label: 'Adiantamento Rafael', value: 'Abatido automaticamente' },
    ],
  },
  {
    id: 'pix',
    title: 'Pix',
    caption: '12. Cada grupo vê apenas o próprio saldo líquido e copia a chave Pix.',
    screenTitle: 'Seu Acerto',
    badge: 'Privado',
    highlight: 'Saldo do grupo Ana: R$ 94,50',
    rows: [
      { label: 'Recebedor', value: 'Marina Costa' },
      { label: 'Chave Pix', value: 'marina@exemplo.com.br', tone: 'gold' },
      { label: 'Ação', value: 'Copiar chave e pagar no banco' },
    ],
  },
  {
    id: 'comprovante',
    title: 'Comprovante',
    caption: '13. Convidado registra o pagamento e anexa o Comprovante do pagamento.',
    screenTitle: 'Enviar Comprovante',
    badge: 'Em conferência',
    highlight: 'Comprovante do pagamento enviado',
    rows: [
      { label: 'Valor informado', value: 'R$ 94,50' },
      { label: 'Status', value: 'Aguardando conferência', tone: 'gold' },
      { label: 'Segurança', value: 'Convidado não confirma o próprio Pix' },
    ],
  },
  {
    id: 'conferencia',
    title: 'Conferência',
    caption: '14. Organizador ou recebedor confere o extrato e confirma ou rejeita com motivo.',
    screenTitle: 'Conferir Recebimentos',
    badge: 'Recebedor',
    highlight: '2 confirmados • 1 em conferência • 1 pendente',
    rows: [
      { label: 'Grupo Ana', value: 'R$ 94,50 — Confirmado', tone: 'green' },
      { label: 'Grupo Bruno', value: 'R$ 47,25 — Lembrete WhatsApp' },
      { label: 'Grupo Rafael', value: 'Crédito R$ 189,00 a receber', tone: 'gold' },
    ],
  },
  {
    id: 'encerramento',
    title: 'Encerramento',
    caption: '15. Evento concluído somente quando todos os saldos e repasses estão quitados.',
    screenTitle: 'Evento Concluído',
    badge: 'Quitado',
    highlight: 'Todos os saldos e repasses resolvidos',
    rows: [
      { label: 'Arrecadado', value: 'R$ 378,00 (100%)', tone: 'green' },
      { label: 'Repasses', value: 'Crédito de Rafael quitado', tone: 'green' },
      { label: 'Relatório', value: 'Resumo e CSV prontos para exportar' },
    ],
  },
];

const STEP_DURATION_MS = 5200; // 15 * 5.2s = 78s

export function IphoneTour() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const inViewRef = useRef(true);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    if (mq.matches) setPlaying(false);
    const onChange = () => {
      setReducedMotion(mq.matches);
      if (mq.matches) setPlaying(false);
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        inViewRef.current = entries[0]?.isIntersecting ?? true;
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!playing || reducedMotion) return;
    const id = window.setInterval(() => {
      if (document.hidden || !inViewRef.current) return;
      setIndex((prev) => (prev + 1) % TOUR_STEPS.length);
    }, STEP_DURATION_MS);
    return () => window.clearInterval(id);
  }, [playing, reducedMotion]);

  const step = TOUR_STEPS[index];

  return (
    <section
      ref={containerRef}
      aria-label="Demonstração interativa em 15 etapas"
      style={{
        display: 'grid',
        gap: 24,
        justifyItems: 'center',
      }}
    >
      {/* iPhone frame */}
      <div
        style={{
          width: '100%',
          maxWidth: 360,
          borderRadius: 42,
          padding: 12,
          background: 'linear-gradient(160deg, #2b2429 0%, #141114 100%)',
          border: '1px solid #3c3339',
          boxShadow: '0 28px 64px rgba(0,0,0,0.65)',
        }}
      >
        <div
          style={{
            background: 'var(--bg)',
            borderRadius: 32,
            overflow: 'hidden',
            border: '1px solid var(--line)',
            minHeight: 500,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          {/* Dynamic Island */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              paddingTop: 10,
              paddingBottom: 6,
            }}
          >
            <div
              style={{
                width: 96,
                height: 22,
                borderRadius: 999,
                background: '#050405',
                border: '1px solid #241f23',
              }}
            />
          </div>

          {/* Screen content */}
          <div style={{ padding: '10px 16px 18px', flex: 1, display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
              <span style={{ fontSize: 11, color: 'var(--muted)', fontWeight: 600 }}>
                ETAPA {index + 1} DE {TOUR_STEPS.length}
              </span>
              <span className="rp-badge rp-badge-wine">{step.badge}</span>
            </div>

            <div>
              <h3 style={{ margin: 0, fontSize: 21, lineHeight: 1.2 }}>{step.screenTitle}</h3>
              <p style={{ margin: '6px 0 0', fontSize: 13, color: 'var(--rose)', fontWeight: 500 }}>
                {step.highlight}
              </p>
            </div>

            <div style={{ display: 'grid', gap: 8, marginTop: 4 }}>
              {step.rows.map((row) => (
                <div
                  key={row.label}
                  className="rp-card-subtle"
                  style={{
                    padding: '11px 12px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: 10,
                  }}
                >
                  <span style={{ fontSize: 12, color: 'var(--muted)' }}>{row.label}</span>
                  <span
                    style={{
                      fontSize: 13,
                      fontWeight: 600,
                      textAlign: 'right',
                      color:
                        row.tone === 'green'
                          ? 'var(--green)'
                          : row.tone === 'gold'
                          ? 'var(--gold)'
                          : row.tone === 'wine'
                          ? 'var(--rose)'
                          : 'var(--text)',
                    }}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
            </div>

            <div style={{ marginTop: 'auto', paddingTop: 10, display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--line)', fontSize: 11, color: 'var(--muted)' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <ShieldCheck size={13} color="var(--green)" /> Dados fictícios isolados
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                {index === 3 && <MapPin size={13} />}
                {index === 7 && <Receipt size={13} />}
                {index === 11 && <Copy size={13} />}
                {index === 5 && <Users size={13} />}
                {index === 14 && <Check size={13} color="var(--green)" />}
                {index !== 3 && index !== 7 && index !== 11 && index !== 5 && index !== 14 && <Sparkles size={13} />}
                {step.title}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Caption & controls */}
      <div style={{ maxWidth: 520, textAlign: 'center', display: 'grid', gap: 14 }}>
        <p style={{ margin: 0, fontSize: 16, color: 'var(--text)', fontWeight: 500 }}>
          {step.caption}
        </p>

        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="rp-btn rp-btn-secondary"
            aria-label="Etapa anterior"
            onClick={() => setIndex((prev) => (prev - 1 + TOUR_STEPS.length) % TOUR_STEPS.length)}
            style={{ minHeight: 38, padding: '6px 12px' }}
          >
            <ChevronLeft size={16} />
          </button>

          <button
            type="button"
            className="rp-btn rp-btn-primary"
            onClick={() => setPlaying((p) => !p)}
            style={{ minHeight: 38, padding: '6px 16px' }}
          >
            {playing ? <Pause size={15} /> : <Play size={15} />}
            {playing ? 'Pausar' : 'Reproduzir'}
          </button>

          <button
            type="button"
            className="rp-btn rp-btn-secondary"
            aria-label="Próxima etapa"
            onClick={() => setIndex((prev) => (prev + 1) % TOUR_STEPS.length)}
            style={{ minHeight: 38, padding: '6px 12px' }}
          >
            <ChevronRight size={16} />
          </button>

          <button
            type="button"
            className="rp-btn rp-btn-ghost"
            aria-label="Reiniciar tour"
            onClick={() => {
              setIndex(0);
              if (!reducedMotion) setPlaying(true);
            }}
            style={{ minHeight: 38, padding: '6px 12px' }}
          >
            <RotateCcw size={15} />
          </button>
        </div>

        {/* Step dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
          {TOUR_STEPS.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Ir para etapa ${i + 1}: ${s.title}`}
              onClick={() => setIndex(i)}
              style={{
                width: i === index ? 22 : 8,
                height: 8,
                borderRadius: 999,
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                background: i === index ? 'var(--rose)' : 'var(--line)',
                transition: 'width 0.2s ease, background 0.2s ease',
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
