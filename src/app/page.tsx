
'use client';

import Image from 'next/image';
import Link from 'next/link';
import Autoplay from 'embla-carousel-autoplay';
import { useRef } from 'react';

import { Button } from '@/components/ui/button';
import { BookCard } from '@/components/book-card';
import { BookLoader } from '@/components/book-loader';
import { sampleBooks, sampleCategories } from '@/lib/sample-data';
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

export default function Home() {
  const [isLoadingBooks, setIsLoadingBooks] = useState(true);
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    // Simulate fetching data
    setTimeout(() => {
      setBooks(sampleBooks);
      setCategories(sampleCategories);
      setIsLoadingBooks(false);
    }, 1000);
  }, []);

  const heroBooks = books?.slice(0, 5) || [];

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
  const featuredCategories = categories?.slice(0, 5) || [];
  
  const autoplayPlugin = useRef(
    Autoplay({ delay: 2000, stopOnInteraction: false, stopOnMouseEnter: true })
  );

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section
        className="w-full relative transition-colors duration-1000 overflow-hidden bg-background"
      >
        <div className="liquid-container">
          <div className="liquid-shape"></div>
          <div className="liquid-shape"></div>
          <div className="liquid-shape"></div>
        </div>
        {/* SVG for goo effect */}
        <svg style={{ position: 'absolute', width: 0, height: 0 }}>
          <defs>
            <filter id="goo">
              <feGaussianBlur in="SourceGraphic" stdDeviation="10" result="blur" />
              <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 18 -7" result="goo" />
              <feBlend in="SourceGraphic" in2="goo" />
            </filter>
          </defs>
        </svg>

        <div className="relative container mx-auto px-4 z-10">
          <div className="grid md:grid-cols-2 gap-8 items-center min-h-[60vh] md:min-h-[70vh] py-16 md:py-0">
            <div className="text-center md:text-left">
              <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground">
                Featured Books
              </h1>
              <p className="mt-4 max-w-lg mx-auto md:mx-0 text-lg text-foreground/80">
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
            {featuredCategories.map((category) => (
              <CategoryCard key={category.id} category={category} />
            ))}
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
