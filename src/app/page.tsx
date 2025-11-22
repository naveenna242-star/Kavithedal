
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BookCard } from '@/components/book-card';
import { BookLoader } from '@/components/book-loader';
import { useState } from 'react';
import type { Book, Category } from '@/lib/types';
import { cn } from '@/lib/utils';
import { CategoryCard } from '@/components/category-card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, limit, query } from 'firebase/firestore';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const firestore = useFirestore();

  const booksQuery = useMemoFirebase(() => query(collection(firestore, 'books'), limit(10)), [firestore]);
  const { data: books, isLoading: isLoadingBooks } = useCollection<Book>(booksQuery);

  const categoriesQuery = useMemoFirebase(() => query(collection(firestore, 'categories'), limit(5)), [firestore]);
  const { data: categories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-background');
  
  const featuredBooks = books?.slice(0, 10) || [];
  const featuredCategories = categories || [];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section
        className="w-full relative bg-background overflow-hidden"
      >
        <div className="relative container mx-auto px-4 z-20">
          <div className="grid md:grid-cols-1 gap-8 items-center min-h-[70vh] md:min-h-[80vh] py-16 text-center">
            <div className="text-foreground">
              <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground/90">
                Over 2,400,000
                <br />
                Unique Books to Discover
              </h1>
              <p className="mt-4 max-w-lg mx-auto text-lg text-muted-foreground">
                Discover worlds of wonder and adventure. Find your next great
                read from our curated collection of featured books.
              </p>
              <Button asChild className="mt-8" size="lg">
                <Link href="/books">Explore Our Collection</Link>
              </Button>
            </div>
          </div>
        </div>
         {heroImage && (
            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-48 md:h-64 z-10">
                 <Image
                    src={heroImage.imageUrl}
                    alt={heroImage.description}
                    fill
                    className="object-contain"
                    data-ai-hint={heroImage.imageHint}
                    priority
                />
            </div>
        )}
        <div className="absolute bottom-0 left-0 w-full h-1/2 bg-gradient-to-t from-white to-transparent z-0"></div>
      </section>

      {/* Categories Section */}
      <section className="py-12 md:py-20 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-12">
            Shop by Category
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 md:gap-8">
            {isLoadingCategories ? (
               [...Array(5)].map((_, i) => (
                <div key={i} className="flex justify-center items-center h-full">
                  <div className="w-full aspect-[2/3] bg-muted rounded-lg animate-pulse" />
                </div>
              ))
            ) : (
              featuredCategories.map((category) => (
                <CategoryCard key={category.id} category={category} />
              ))
            )}
          </div>
           <div className="text-center mt-12">
            <Button asChild variant="outline">
              <Link href="/categories">View All Categories</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Featured Books Section */}
      <section className="py-12 md:py-20 bg-secondary/50">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-12">
            Our Bestsellers
          </h2>
          {isLoadingBooks ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="flex justify-center items-center h-full">
                  <BookLoader />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
              {featuredBooks.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
          <div className="text-center mt-12">
            <Button asChild>
              <Link href="/books">View All Books</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
