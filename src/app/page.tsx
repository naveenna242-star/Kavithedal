
'use client';

import Image from 'next/image';
import Link from 'next/link';
import Autoplay from 'embla-carousel-autoplay';
import { useRef } from 'react';

import { Button } from '@/components/ui/button';
import { BookCard } from '@/components/book-card';
import { BookLoader } from '@/components/book-loader';
import { useState, useEffect, useCallback } from 'react';
import type { Book, Category } from '@/lib/types';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import { CategoryCard } from '@/components/category-card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, limit, query } from 'firebase/firestore';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function Home() {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  const firestore = useFirestore();

  const booksQuery = useMemoFirebase(() => query(collection(firestore, 'books'), limit(10)), [firestore]);
  const { data: books, isLoading: isLoadingBooks } = useCollection<Book>(booksQuery);

  const categoriesQuery = useMemoFirebase(() => query(collection(firestore, 'categories'), limit(5)), [firestore]);
  const { data: categories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const heroBooks = books?.slice(0, 5) || [];
  const heroImage = PlaceHolderImages.find(p => p.id === 'hero-background');


  const handleSlideChange = useCallback((api: CarouselApi) => {
    if (api && heroBooks.length > 0) {
      const selectedIndex = api.selectedScrollSnap();
      setCurrent(selectedIndex);
    }
  }, [heroBooks]);

  useEffect(() => {
    if (!api) {
      return;
    }
    handleSlideChange(api);
    api.on('select', handleSlideChange);
    return () => {
      api.off('select', handleSlideChange);
    };
  }, [api, handleSlideChange]);

  const featuredBooks = books?.slice(0, 10) || [];
  const featuredCategories = categories || [];
  
  const autoplayPlugin = useRef(
    Autoplay({ delay: 3000, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section
        className="w-full relative bg-background overflow-hidden"
      >
        {heroImage && (
            <Image
                src={heroImage.imageUrl}
                alt={heroImage.description}
                fill
                className="object-cover z-0"
                data-ai-hint={heroImage.imageHint}
                priority
            />
        )}
        <div className="absolute inset-0 z-10 bg-black/40" />
        <div className="relative container mx-auto px-4 z-20">
          <div className="grid md:grid-cols-2 gap-8 items-center min-h-[60vh] md:min-h-[70vh] py-16 md:py-0">
            <div className="text-center md:text-left text-white">
              <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight">
                Explore the World.
                <br />
                Rediscover Yourself.
              </h1>
              <p className="mt-4 max-w-lg mx-auto md:mx-0 text-lg text-white/80">
                Discover worlds of wonder and adventure. Find your next great
                read from our curated collection of featured books.
              </p>
              <Button asChild className="mt-8" size="lg">
                <Link href="/books">Explore Our Collection</Link>
              </Button>
            </div>
            <div className="relative h-96 flex items-center justify-center">
              {isLoadingBooks ? <BookLoader /> : (
                <Carousel
                  setApi={setApi}
                  className="w-full max-w-md"
                  plugins={[autoplayPlugin.current]}
                  opts={{
                    loop: true,
                    align: 'center',
                  }}
                >
                  <CarouselContent>
                    {heroBooks.map((book, index) => (
                      <CarouselItem key={book.id} className="basis-1/2 flex justify-center">
                         <div
                            className={cn(
                              "relative aspect-[2/3] w-48 rounded-md shadow-2xl overflow-hidden transition-all duration-500 ease-in-out",
                              current === index ? 'scale-110 z-10' : 'scale-90 opacity-50'
                            )}
                          >
                           <Image
                              src={book.imageUrl}
                              alt={book.title}
                              fill
                              className="object-cover rounded-md"
                            />
                         </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                  <CarouselPrevious className="absolute left-0 top-1/2 -translate-y-1/2 z-10 hidden md:flex" />
                  <CarouselNext className="absolute right-0 top-1/2 -translate-y-1/2 z-10 hidden md:flex" />
                </Carousel>
              )}
            </div>
          </div>
        </div>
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
