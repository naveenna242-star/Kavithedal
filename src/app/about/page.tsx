
'use client';

import { useDoc, useFirestore, useMemoFirebase } from '@/firebase';
import type { AboutPageContent } from '@/lib/types';
import { doc } from 'firebase/firestore';
import Image from 'next/image';
import { LoadingSpinner } from '@/components/loading-spinner';

export default function AboutPage() {
  const firestore = useFirestore();
  const aboutContentRef = useMemoFirebase(() => doc(firestore, 'siteContent', 'about'), [firestore]);
  const { data: content, isLoading } = useDoc<AboutPageContent>(aboutContentRef);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
       {content ? (
        <div className="grid md:grid-cols-2 gap-12 items-center">
            <div className="prose prose-lg max-w-none text-foreground/80">
                <h1 className="font-headline text-4xl md:text-5xl font-bold mb-6">{content.title}</h1>
                <p>{content.description}</p>
            </div>
            <div className="relative aspect-square w-full rounded-lg shadow-2xl overflow-hidden">
                <Image
                    src={content.imageUrl}
                    alt={content.title || 'About us image'}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                />
            </div>
        </div>
      ) : (
        <div className="text-center">
          <h1 className="font-headline text-4xl md:text-5xl font-bold">About Us</h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Content is being updated. Please check back soon.
          </p>
        </div>
      )}
    </div>
  );
}
