'use client';

import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export type ToastTone = 'success' | 'error' | 'info';

export type ToastItem = {
  id: string;
  message: string;
  tone: ToastTone;
};

const EVENT_NAME = 'repartiu:toast';

export function notify(message: string, tone: ToastTone = 'success') {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<ToastItem>(EVENT_NAME, {
      detail: {
        id: Math.random().toString(36).slice(2),
        message,
        tone,
      },
    })
  );
}

export function ToastViewport() {
  const [items, setItems] = useState<ToastItem[]>([]);

  useEffect(() => {
    const onToast = (e: Event) => {
      const detail = (e as CustomEvent<ToastItem>).detail;
      if (!detail?.message) return;
      setItems((prev) => [...prev.slice(-2), detail]);
      window.setTimeout(() => {
        setItems((prev) => prev.filter((item) => item.id !== detail.id));
      }, 5000);
    };
    window.addEventListener(EVENT_NAME, onToast);
    return () => window.removeEventListener(EVENT_NAME, onToast);
  }, []);

  if (items.length === 0) return null;

  return (
    <div
      aria-live="polite"
      style={{
        position: 'fixed',
        top: 'calc(16px + env(safe-area-inset-top))',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 100,
        width: 'min(92vw, 440px)',
        display: 'grid',
        gap: 8,
        pointerEvents: 'none',
      }}
    >
      {items.map((item) => {
        const isErr = item.tone === 'error';
        const isInfo = item.tone === 'info';
        const border = isErr
          ? 'rgba(224, 154, 154, 0.45)'
          : isInfo
          ? 'rgba(197, 165, 117, 0.45)'
          : 'rgba(159, 196, 170, 0.45)';
        const color = isErr
          ? '#e09a9a'
          : isInfo
          ? '#c5a575'
          : '#9fc4aa';

        return (
          <div
            key={item.id}
            role={isErr ? 'alert' : 'status'}
            style={{
              pointerEvents: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              padding: '12px 14px',
              borderRadius: 14,
              background: 'rgba(25, 22, 25, 0.96)',
              border: `1px solid ${border}`,
              boxShadow: '0 14px 36px rgba(0, 0, 0, 0.5)',
              backdropFilter: 'blur(12px)',
              color: '#f0e8dc',
              fontSize: 14,
              fontWeight: 500,
              animation: 'rpToastIn 0.24s ease-out',
            }}
          >
            {isErr ? (
              <AlertCircle size={18} color={color} style={{ flexShrink: 0 }} />
            ) : isInfo ? (
              <Info size={18} color={color} style={{ flexShrink: 0 }} />
            ) : (
              <CheckCircle2 size={18} color={color} style={{ flexShrink: 0 }} />
            )}
            <span style={{ flex: 1, lineHeight: 1.35 }}>{item.message}</span>
            <button
              type="button"
              aria-label="Fechar aviso"
              onClick={() => setItems((prev) => prev.filter((x) => x.id !== item.id))}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#a99fa1',
                cursor: 'pointer',
                padding: 4,
                display: 'grid',
                placeItems: 'center',
              }}
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
      <style>{`
        @keyframes rpToastIn {
          from { opacity: 0; transform: translateY(-10px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @media (prefers-reduced-motion: reduce) {
          @keyframes rpToastIn { from { opacity: 1; } to { opacity: 1; } }
        }
      `}</style>
    </div>
  );
}
