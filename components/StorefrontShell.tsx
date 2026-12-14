'use client';

import { Suspense } from 'react';
import { usePathname } from 'next/navigation';
import ProductQuickViewModal from '@/components/ProductQuickViewModal';

function Chrome({ navbar }: { navbar: React.ReactNode }) {
  const pathname = usePathname() ?? '';
  const isStudio = pathname === '/studio' || pathname.startsWith('/studio/');

  if (isStudio) return null;

  return (
    <>
      {navbar}
      <ProductQuickViewModal />
    </>
  );
}

export default function StorefrontShell({
  navbar,
  children,
}: {
  navbar: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <>
      <Suspense fallback={null}>
        <Chrome navbar={navbar} />
      </Suspense>
      <div className="flex-1">{children}</div>
    </>
  );
}