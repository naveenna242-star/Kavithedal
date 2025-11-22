
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BookCard } from '@/components/book-card';
import { BookLoader } from '@/components/book-loader';
import type { Book, Category } from '@/lib/types';
import { CategoryCard } from '@/components/category-card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, limit, query } from 'firebase/firestore';
import { sampleCategories } from '@/lib/sample-data';
import { Skeleton } from '@/components/ui/skeleton';
import { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';

export default function Home() {
  const firestore = useFirestore();

  const booksQuery = useMemoFirebase(() => query(collection(firestore, 'books'), limit(10)), [firestore]);
  const { data: books, isLoading: isLoadingBooks } = useCollection<Book>(booksQuery);

  const categoriesQuery = useMemoFirebase(() => query(collection(firestore, 'categories'), limit(5)), [firestore]);
  const { data: dbCategories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const featuredCategories = dbCategories && dbCategories.length > 0 ? dbCategories : sampleCategories.slice(0, 5);
  const featuredBooks = books?.slice(0, 10) || [];
  
  const heroBooks = books?.slice(0, 5) || [];
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (heroBooks.length > 0) {
      const interval = setInterval(() => {
        setActiveIndex((current) => (current + 1) % heroBooks.length);
      }, 4000); // Change image every 4 seconds
      return () => clearInterval(interval);
    }
  }, [heroBooks.length]);

  return (
    <div className="flex flex-col">
       <section className="relative w-full h-[60vh] min-h-[400px] md:h-[70vh] flex items-center justify-center overflow-hidden bg-background">
        {isLoadingBooks ? (
          <BookLoader />
        ) : (
          <div className="book-gallery">
            {heroBooks.map((book, index) => (
              <div
                key={book.id}
                className="gallery-book-wrapper"
                data-active={index === activeIndex}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <div className="gallery-book-perspective">
                  <div className="gallery-book">
                    <Image
                      src={book.imageUrl}
                      alt={book.title}
                      fill
                      className="gallery-book-cover"
                      sizes="33vw"
                    />
                     <div className="gallery-book-content">
                        <h2 className="gallery-book-title">{book.title}</h2>
                        <Button asChild variant="secondary" size="sm">
                           <Link href={`/books/${book.id}`}>View Details</Link>
                        </Button>
                      </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>


      {/* Categories Section */}
      <section className="py-12 md:py-20 bg-secondary/50">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-12">
            Explore by Category
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6 md:gap-8">
            {isLoadingCategories ? (
               [...Array(5)].map((_, i) => (
                <div key={i} className="flex justify-center items-center h-full">
                  <div className="w-full aspect-[2/3] bg-muted rounded-lg" />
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
      <section className="py-12 md:py-20 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-12">
            Featured Books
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
