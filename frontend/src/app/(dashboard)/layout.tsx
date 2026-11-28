'use client';

import { Suspense, useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Sidebar } from '@/components/common/sidebar';
import { Navbar } from '@/components/common/navbar';
import { MobileNav } from '@/components/common/mobile-nav';
import { PageTransition } from '@/components/common/page-transition';
import { cn } from '@/lib/utils';

function DashboardMain({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isFullWidthPage = pathname === '/gifts';

  return (
    <main
      className={cn(
        'flex-1 p-4 sm:p-6 pb-24 sm:pb-24 lg:pb-10 w-full mx-auto',
        isFullWidthPage ? 'lg:px-6 max-w-none' : 'lg:p-8 max-w-7xl',
      )}
    >
      <Suspense fallback={<div className="w-full">{children}</div>}>
        <PageTransition>{children}</PageTransition>
      </Suspense>
    </main>
  );
}

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('sidebarCollapsed');
    if (saved === 'true') {
      setSidebarCollapsed(true);
    }
  }, []);

  const toggleSidebar = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem('sidebarCollapsed', String(next));
      return next;
    });
  };

  return (
    <div className="relative min-h-screen bg-[#FAF8F3] text-[#2B3927] selection:bg-[#E2EBE0] selection:text-[#2B3927] font-khmer-body overflow-x-clip">
      {/* 1. HOMEPAGE MATCHING BACKGROUND TEXTURE */}
      <div
        className="fixed inset-0 z-0 bg-cover bg-center bg-no-repeat pointer-events-none opacity-95 transition-opacity duration-700"
        style={{ backgroundImage: "url('/background/background.jpg')" }}
      />

      {/* 2. SUBTLE WARM TINT OVERLAY */}
      <div className="fixed inset-0 z-0 bg-gradient-to-b from-[#FAF8F3]/20 via-[#FAF8F3]/10 to-[#FAF8F3]/30 pointer-events-none" />

      {/* 3. CONTENT SHELL */}
      <div className="relative z-10 min-h-screen flex">
        <Suspense fallback={<aside className={cn('hidden lg:flex fixed inset-y-0 z-30', sidebarCollapsed ? 'w-20' : 'w-64')} />}>
          <Sidebar collapsed={sidebarCollapsed} onToggle={toggleSidebar} />
        </Suspense>
        <div
          className={cn(
            'flex flex-col flex-1 min-w-0 min-h-screen w-full transition-[padding] duration-300',
            sidebarCollapsed ? 'lg:pl-20' : 'lg:pl-64',
          )}
        >
          <Navbar />
          <Suspense
            fallback={
              <main className="flex-1 p-4 sm:p-6 lg:p-8 pb-24 sm:pb-24 lg:pb-10 max-w-7xl w-full mx-auto">
                {children}
              </main>
            }
          >
            <DashboardMain>{children}</DashboardMain>
          </Suspense>
          <Suspense fallback={null}>
            <MobileNav />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
