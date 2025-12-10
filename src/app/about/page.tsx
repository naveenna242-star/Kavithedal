
'use client';

import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { AboutAuthor } from '@/lib/types';
import { collection } from 'firebase/firestore';
import Image from 'next/image';
import { LoadingSpinner } from '@/components/loading-spinner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

function AuthorCard({ author }: { author: AboutAuthor }) {
  return (
    <Card className="text-center overflow-hidden transform transition-all duration-300 hover:scale-105 hover:shadow-xl">
        <div className="relative aspect-square w-full">
            <Image
                src={author.imageUrl}
                alt={`Photo of ${author.name}`}
                fill
                className="object-cover"
            />
        </div>
        <CardHeader>
            <CardTitle className="font-headline text-xl">{author.name}</CardTitle>
        </CardHeader>
        <CardContent>
            <p className="text-sm text-muted-foreground">{author.bio}</p>
        </CardContent>
    </Card>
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
       <div className="text-center mb-12">
            <h1 className="font-headline text-4xl md:text-5xl font-bold">Meet Our Team</h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg text-muted-foreground">
                We are a passionate team of authors, editors, and book lovers dedicated to bringing you the best literary experiences.
            </p>
        </div>

       {authors && authors.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {authors.map((author) => (
                <AuthorCard key={author.id} author={author} />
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

    