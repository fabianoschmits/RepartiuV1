'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { CalendarDays, Home, PlusCircle, User, Wallet } from 'lucide-react';
import { motion } from 'motion/react';
import { useRef } from 'react';
import { BrandLogo } from '@/components/ui/BrandLogo';

const NAV_ITEMS = [
  { href: '/app', label: 'Início', icon: Home },
  { href: '/app/eventos', label: 'Eventos', icon: CalendarDays },
  { href: '/app/eventos/novo', label: 'Criar', icon: PlusCircle },
  { href: '/app/pagamentos', label: 'Acertos', icon: Wallet },
  { href: '/app/perfil', label: 'Perfil', icon: User },
] as const;

export function AppNav() {
  const pathname = usePathname();
  const router = useRouter();
  const touchStartX = useRef<number | null>(null);

  const activeIndex = NAV_ITEMS.findIndex((item) =>
    item.href === '/app' ? pathname === '/app' : pathname.startsWith(item.href)
  );

  function onTouchStart(e: React.TouchEvent) {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  }

  function onTouchEnd(e: React.TouchEvent) {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) < 48 || activeIndex < 0) return;
    const nextIndex = delta < 0 ? activeIndex + 1 : activeIndex - 1;
    if (nextIndex >= 0 && nextIndex < NAV_ITEMS.length) {
      router.push(NAV_ITEMS[nextIndex].href);
    }
  }

  return (
    <>
      {/* Desktop compact header */}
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
            height: 62,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
          }}
        >
          <BrandLogo href="/app" size="sm" />

          <nav
            aria-label="Navegação principal"
            style={{
              display: 'none',
            }}
            className="rp-desktop-nav"
          >
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === '/app'
                  ? pathname === '/app'
                  : pathname.startsWith(item.href);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '7px 14px',
                    borderRadius: 999,
                    fontSize: 14,
                    fontWeight: 500,
                    color: active ? 'var(--text)' : 'var(--muted)',
                    background: active ? 'var(--wine)' : 'transparent',
                    whiteSpace: 'nowrap',
                  }}
                >
                  <Icon size={15} />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Mobile bottom capsule nav */}
      <nav
        aria-label="Menu inferior"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        className="rp-mobile-nav"
        style={{
          position: 'fixed',
          left: 12,
          right: 12,
          bottom: 'calc(10px + env(safe-area-inset-bottom))',
          zIndex: 50,
          background: 'rgba(25, 22, 25, 0.94)',
          backdropFilter: 'blur(14px)',
          border: '1px solid var(--line)',
          borderRadius: 999,
          padding: 5,
          display: 'grid',
          gridTemplateColumns: `repeat(${NAV_ITEMS.length}, minmax(0, 1fr))`,
          gap: 2,
          boxShadow: '0 12px 32px rgba(0,0,0,0.45)',
        }}
      >
        {NAV_ITEMS.map((item) => {
          const active =
            item.href === '/app'
              ? pathname === '/app'
              : pathname.startsWith(item.href);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              style={{
                position: 'relative',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                minHeight: 48,
                padding: '4px 2px',
                borderRadius: 999,
                color: active ? 'var(--text)' : 'var(--muted)',
                fontSize: 11,
                fontWeight: active ? 600 : 500,
                whiteSpace: 'nowrap',
                overflow: 'hidden',
              }}
            >
              {active && (
                <motion.span
                  layoutId="rp-nav-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: 999,
                    background: 'var(--wine)',
                    zIndex: 0,
                  }}
                />
              )}
              <Icon size={17} style={{ position: 'relative', zIndex: 1 }} />
              <span style={{ position: 'relative', zIndex: 1 }}>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <style>{`
        @media (min-width: 768px) {
          .rp-desktop-nav { display: flex !important; align-items: center; gap: 6px; }
          .rp-mobile-nav { display: none !important; }
        }
      `}</style>
    </>
  );
}
