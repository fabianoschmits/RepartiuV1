'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';

interface SheetModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}

export function SheetModal({ open, onClose, title, subtitle, children }: SheetModalProps) {
  const [dragY, setDragY] = useState(0);
  const startYRef = useRef<number | null>(null);
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    setDragY(0);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  function onHandlePointerDown(e: React.PointerEvent) {
    startYRef.current = e.clientY;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }

  function onHandlePointerMove(e: React.PointerEvent) {
    if (startYRef.current === null) return;
    const delta = Math.max(0, e.clientY - startYRef.current);
    setDragY(delta);
  }

  function onHandlePointerUp() {
    if (startYRef.current === null) return;
    if (dragY > 90) {
      onClose();
    } else {
      setDragY(0);
    }
    startYRef.current = null;
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 60,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
        background: 'rgba(10, 8, 10, 0.72)',
        backdropFilter: 'blur(6px)',
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={sheetRef}
        style={{
          width: '100%',
          maxWidth: 560,
          maxHeight: '88dvh',
          background: 'var(--panel)',
          borderTop: '1px solid var(--line)',
          borderLeft: '1px solid var(--line)',
          borderRight: '1px solid var(--line)',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          display: 'flex',
          flexDirection: 'column',
          transform: `translateY(${dragY}px)`,
          transition: startYRef.current === null ? 'transform 0.2s ease' : 'none',
          paddingBottom: 'env(safe-area-inset-bottom)',
        }}
      >
        {/* Puxador superior — único ponto com gesto de arraste para fechar */}
        <div
          onPointerDown={onHandlePointerDown}
          onPointerMove={onHandlePointerMove}
          onPointerUp={onHandlePointerUp}
          onPointerCancel={onHandlePointerUp}
          style={{
            padding: '12px 18px 8px',
            cursor: 'grab',
            touchAction: 'none',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 10,
            borderBottom: '1px solid var(--line)',
          }}
        >
          <div
            style={{
              width: 42,
              height: 4,
              borderRadius: 999,
              background: 'var(--line)',
            }}
          />
          <div
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div>
              <h2 style={{ margin: 0, fontSize: 19, fontWeight: 600 }}>{title}</h2>
              {subtitle && (
                <p style={{ margin: '2px 0 0', fontSize: 13, color: 'var(--muted)' }}>
                  {subtitle}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="rp-btn rp-btn-ghost"
              style={{ minHeight: 36, padding: '6px 8px' }}
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Conteúdo com scroll independente */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '18px',
            WebkitOverflowScrolling: 'touch',
          }}
        >
          {children}
        </div>
      </div>
    </div>
  );
}
