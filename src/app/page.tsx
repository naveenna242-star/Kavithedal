'use client';

import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { BookCard } from '@/components/book-card';
import { BookLoader } from '@/components/book-loader';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { sampleBooks } from '@/lib/sample-data';
import { useState, useEffect } from 'react';
import type { Book } from '@/lib/types';


export default function Home() {
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-background');
  const [isLoadingBooks, setIsLoadingBooks] = useState(true);
  const [books, setBooks] = useState<Book[]>([]);

  useEffect(() => {
    // Simulate fetching data
    setTimeout(() => {
      setBooks(sampleBooks);
      setIsLoadingBooks(false);
    }, 1000);
  }, []);

  const featuredBooks = books?.slice(0, 4) || [];

  return (
    <div className="flex flex-col">
      <section className="relative w-full h-[60vh] text-white">
        {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              priority
              data-ai-hint={heroImage.imageHint}
            />
        )}
         <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-center p-4 pt-16">
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight drop-shadow-md">
            Kavithedal
          </h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl">
            Discover your next favorite book. Explore our vast collection of literary treasures.
          </p>
          <Button asChild className="mt-8" size="lg">
              <Link href="/books">Explore Books</Link>
          </Button>
        </div>
      </section>
      
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-10">
            Featured Books
          </h2>
          {isLoadingBooks ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="flex justify-center items-center h-96">
                  <BookLoader />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {featuredBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
          <div className="text-center mt-12">
            <Button asChild variant="outline">
              <Link href="/books">View All Books</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
