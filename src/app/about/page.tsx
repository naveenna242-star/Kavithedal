
'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { AboutAuthor } from '@/lib/types';
import { collection } from 'firebase/firestore';
import Image from 'next/image';
import { LoadingSpinner } from '@/components/loading-spinner';
import { cn } from '@/lib/utils';

function AuthorRow({ author, index }: { author: AboutAuthor; index: number }) {
  const isEven = index % 2 === 0;

  return (
    <div className="grid md:grid-cols-2 items-center gap-8 md:gap-12">
      <div className={cn("relative aspect-square w-full rounded-lg shadow-lg overflow-hidden", isEven ? 'md:order-1' : 'md:order-2')}>
        <Image
          src={author.imageUrl}
          alt={`Photo of ${author.name}`}
          fill
          className="object-cover"
        />
      </div>
      <div className={cn("space-y-4", isEven ? 'md:order-2' : 'md:order-1')}>
        <h2 className="font-headline text-3xl font-bold text-primary">{author.name}</h2>
        <p className="text-muted-foreground leading-relaxed">{author.bio}</p>
      </div>
    </div>
  );
}


export default function AboutPage() {
  const firestore = useFirestore();
  const aboutAuthorsQuery = useMemoFirebase(() => collection(firestore, 'aboutAuthors'), [firestore]);
  const { data: authors, isLoading } = useCollection<AboutAuthor>(aboutAuthorsQuery);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
       {authors && authors.length > 0 ? (
        <div className="space-y-16 md:space-y-24">
            {authors.map((author, index) => (
                <AuthorRow key={author.id} author={author} index={index} />
            ))}
        </div>
      ) : (
        <div className="text-center py-16">
          <p className="text-lg text-muted-foreground">
            Our team is growing! Content is being updated. Please check back soon.
          </p>
        </div>
      )}
    </div>
  );
}
