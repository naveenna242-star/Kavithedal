
'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, query, where } from 'firebase/firestore';
import type { Banner } from '@/lib/types';
import Link from 'next/link';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import React from 'react';

export function TopBanner() {
  const firestore = useFirestore();
  const bannerQuery = useMemoFirebase(
    () => query(collection(firestore, 'banners'), where('isActive', '==', true)),
    [firestore]
  );
  const { data: banners, isLoading } = useCollection<Banner>(bannerQuery);
  const autoplay = React.useRef(
    Autoplay({ delay: 5000, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  if (isLoading || !banners || banners.length === 0) {
    return null;
  }

  const BannerContent = ({ banner }: { banner: Banner }) => {
    const bannerStyle: React.CSSProperties = {
      backgroundColor: banner.imageUrl ? undefined : (banner.backgroundColor || 'hsl(var(--primary))'),
      color: banner.textColor || 'hsl(var(--primary-foreground))',
      minHeight: banner.height && banner.height > 0 ? `${banner.height}px` : '80px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
      width: '100%'
    };

    const content = (
      <p className="font-medium text-lg">{banner.text}</p>
    );

    return (
      <div style={bannerStyle}>
        {banner.imageUrl && (
          <>
            <div 
              className="absolute inset-0 bg-cover bg-center" 
              style={{ backgroundImage: `url(${banner.imageUrl})` }}
            />
            <div className="absolute inset-0 bg-black/50" />
          </>
        )}
        <div className="relative text-center">
            {banner.linkUrl ? (
              <Link href={banner.linkUrl} className="hover:underline">
                {content}
              </Link>
            ) : (
              content
            )}
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-50">
        <Carousel
            opts={{
                loop: true,
            }}
            plugins={[autoplay.current]}
            className="w-full"
        >
            <CarouselContent>
                {banners.map((banner) => (
                <CarouselItem key={banner.id}>
                    <BannerContent banner={banner} />
                </CarouselItem>
                ))}
            </CarouselContent>
        </Carousel>
    </div>
  );
}
