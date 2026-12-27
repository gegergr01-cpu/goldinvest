import Link from 'next/link';
import { redirect } from 'next/navigation';
import prisma from '@/lib/prisma';
import { createClient } from '@/utils/supabase/server';
import NotificationBell from '@/components/layout/NotificationBell';
import AdminSidebarNav from '@/components/admin/AdminSidebarNav';
import { getTranslations } from 'next-intl/server';
import AutoLogout from '@/components/AutoLogout';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const t = await getTranslations('AdminLayout');

  // 1. Check if an admin exists in the database
  const adminCount = await prisma.user.count({ where: { role: 'ADMIN' } });
  if (adminCount === 0) {
    redirect('/admin/setup');
  }

  // 2. Check current session
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  
  if (!user) {
    redirect('/admin/login');
  }

  // 3. Verify user role
  const dbUser = await prisma.user.findUnique({ where: { id: user.id } });
  if (!dbUser || dbUser.role !== 'ADMIN') {
    // Optionally sign out the non-admin user
    redirect('/admin/login');
  }

  return (
    <div className="admin-luxury-theme min-h-screen flex">
      <AutoLogout redirectUrl="/admin/login" timeoutMs={15 * 60 * 1000} />

      {/* Left Slim Icon Rail (matching luxury mockup) */}
      <div className="hidden sm:flex flex-col items-center w-14 bg-[#F5EFE1] border-r border-[#DDD0B8] py-4 space-y-2.5 shrink-0">
        <Link href="/admin" title={t('dashboard')} className="w-9 h-9 rounded-xl bg-[#FCF8EF] border border-[#D6C5A5] text-[#4A3F2E] hover:bg-[#E3CFA9] hover:text-[#231E16] flex items-center justify-center transition-colors shadow-xs">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
        </Link>
        <Link href="/admin/products" title={t('products')} className="w-9 h-9 rounded-xl bg-[#FCF8EF] border border-[#D6C5A5] text-[#4A3F2E] hover:bg-[#E3CFA9] hover:text-[#231E16] flex items-center justify-center transition-colors shadow-xs">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
        </Link>
        <Link href="/admin/orders" title={t('orders')} className="w-9 h-9 rounded-xl bg-[#FCF8EF] border border-[#D6C5A5] text-[#4A3F2E] hover:bg-[#E3CFA9] hover:text-[#231E16] flex items-center justify-center transition-colors shadow-xs">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg>
        </Link>
        <Link href="/admin/chat" title={t('customer_chat')} className="w-9 h-9 rounded-xl bg-[#FCF8EF] border border-[#D6C5A5] text-[#4A3F2E] hover:bg-[#E3CFA9] hover:text-[#231E16] flex items-center justify-center transition-colors shadow-xs">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" /></svg>
        </Link>
        <Link href="/admin/settings" title={t('settings')} className="w-9 h-9 rounded-xl bg-[#FCF8EF] border border-[#D6C5A5] text-[#4A3F2E] hover:bg-[#E3CFA9] hover:text-[#231E16] flex items-center justify-center transition-colors shadow-xs">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" /></svg>
        </Link>
      </div>

      {/* Main Navigation Sidebar */}
      <aside className="w-56 bg-[#F8F2E6] border-r border-[#DDD0B8] shrink-0">
        <div className="h-full flex flex-col">
          <div className="px-4 pt-5 pb-3">
            <Link href="/admin" className="block text-[15px] font-bold tracking-tight text-[#231E16] mb-3.5">
              Golay Invest
            </Link>
            <Link
              href="/admin/products/new"
              className="flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-[#FCF8EF] border border-[#D4C2A0] text-[13px] font-semibold text-[#231E16] hover:bg-[#EFE4CE] transition-colors shadow-xs"
            >
              <span>+ Ajouter un produit</span>
            </Link>
          </div>
          <AdminSidebarNav links={[
            { href: '/admin', label: t('dashboard') },
            { href: '/admin/products', label: t('products') },
            { href: '/admin/categories', label: t('categories') },
            { href: '/admin/brands', label: t('brands') },
            { href: '/admin/tags', label: t('tags') },
            { href: '/admin/orders', label: t('orders') },
            { href: '/admin/quotes', label: 'Devis & Factures' },
            { href: '/admin/reviews', label: t('reviews') },
            { href: '/admin/abandoned-carts', label: t('abandoned_carts') },
            { href: '/admin/coupons', label: t('coupons') },
            { href: '/admin/shipping', label: t('shipping') },
            { href: '/admin/landing', label: t('landing_page') },
            { href: '/admin/chat', label: t('customer_chat') },
            { href: '/admin/blogs', label: t('blog') },
            { href: '/admin/pages', label: t('pages') },
            { href: '/admin/media', label: t('media') },
            { href: '/admin/trash', label: t('trash') },
            { href: '/admin/settings', label: t('settings') },
          ]} />
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 border-b border-[#D8C8AA] bg-[#EFE5D1]/70 backdrop-blur-xs flex items-center justify-between px-6 lg:px-8">
          <h1 className="text-lg font-bold text-[#231E16] tracking-tight">{t('dashboard')}</h1>
          <div className="flex items-center space-x-4">
            <div className="w-9 h-9 rounded-xl bg-[#FCF8EF] border border-[#D4C2A0] flex items-center justify-center shadow-xs">
              <NotificationBell isAdmin={true} />
            </div>
            <div className="flex items-center space-x-3">
              <span className="hidden md:inline text-xs text-[#6B5D47] font-medium">{user.email}</span>
              <form action={async () => {
                'use server';
                const sb = await createClient();
                await sb.auth.signOut({ scope: 'global' });
                redirect('/');
              }}>
                <button type="submit" className="text-xs bg-[#FCF8EF] border border-[#D4C2A0] text-[#4A3F2E] px-3 py-1.5 rounded-xl hover:bg-[#EFE4CE] hover:text-[#231E16] transition-colors font-semibold shadow-xs">
                  {t('sign_out')}
                </button>
              </form>
            </div>
          </div>
        </header>
        <div className="flex-1 p-6 lg:p-8 overflow-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
