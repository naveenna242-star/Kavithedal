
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
  
  const bannerStyle = activeBanner.imageUrl ? {
    color: activeBanner.textColor || 'hsl(var(--primary-foreground))',
  } : {
    backgroundColor: activeBanner.backgroundColor || 'hsl(var(--primary))',
    color: activeBanner.textColor || 'hsl(var(--primary-foreground))',
  };

  const content = (
    <p className="font-medium">{activeBanner.text}</p>
  );

  return (
    <div style={bannerStyle} className="relative z-50 flex h-16 items-center justify-center text-base px-4 overflow-hidden">
      {activeBanner.imageUrl && (
        <>
          <div 
            className="absolute inset-0 bg-cover bg-center" 
            style={{ backgroundImage: `url(${activeBanner.imageUrl})` }}
          />
          <div className="absolute inset-0 bg-black/50" />
        </>
      )}
      <div className="relative">
          {activeBanner.linkUrl ? (
            <Link href={activeBanner.linkUrl} className="hover:underline">
              {content}
            </Link>
          ) : (
            content
          )}
      </div>
    </div>
  );
}
