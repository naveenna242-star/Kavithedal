
'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where, limit } from 'firebase/firestore';
import type { Banner } from '@/lib/types';
import Link from 'next/link';

export function TopBanner() {
  const firestore = useFirestore();
  const bannerQuery = useMemoFirebase(
    () => query(collection(firestore, 'banners'), where('isActive', '==', true), limit(1)),
    [firestore]
  );
  const { data: banners, isLoading } = useCollection<Banner>(bannerQuery);

  const activeBanner = banners?.[0];

  if (isLoading || !activeBanner) {
    return null;
  }
  
  const bannerStyle = {
      backgroundColor: activeBanner.backgroundColor || 'hsl(var(--primary))',
      color: activeBanner.textColor || 'hsl(var(--primary-foreground))',
  };

  const content = (
    <p className="font-medium">{activeBanner.text}</p>
  );

  return (
    <div style={bannerStyle} className="relative z-50 flex h-10 items-center justify-center text-sm px-4">
      {activeBanner.linkUrl ? (
        <Link href={activeBanner.linkUrl} className="hover:underline">
          {content}
        </Link>
      ) : (
        content
      )}
    </div>
  );
}
