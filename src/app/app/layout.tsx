import { redirect } from 'next/navigation';
import { userClient } from '@/lib/supabase/server';
import { AppNav } from '@/components/layout/AppNav';

export const dynamic = 'force-dynamic';

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  try {
    const supabase = await userClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) redirect('/entrar');
  } catch {
    redirect('/entrar');
  }

  return (
    <div className="rp-app-shell">
      <AppNav />
      <main className="rp-container" style={{ paddingTop: 24 }}>
        {children}
      </main>
    </div>
  );
}
