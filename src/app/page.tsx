'use client';

import Image from 'next/image';
import Link from 'next/link';
import Autoplay from 'embla-carousel-autoplay';

import { Button } from '@/components/ui/button';
import { BookCard } from '@/components/book-card';
import { BookLoader } from '@/components/book-loader';
import { sampleBooks } from '@/lib/sample-data';
import { useState, useEffect, useCallback } from 'react';
import type { Book } from '@/lib/types';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  type CarouselApi,
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils';

export default function Home() {
  const [isLoadingBooks, setIsLoadingBooks] = useState(true);
  const [books, setBooks] = useState<Book[]>([]);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [currentThemeColor, setCurrentThemeColor] = useState<string | undefined>(undefined);

  useEffect(() => {
    // Simulate fetching data
    setTimeout(() => {
      const featured = sampleBooks.slice(0, 5);
      setBooks(sampleBooks);
      setIsLoadingBooks(false);
      if (featured.length > 0) {
        setCurrentThemeColor(featured[0].themeColor);
      }
    }, 1000);
  }, []);

  const handleSlideChange = useCallback((api: CarouselApi) => {
    if (api) {
      setCurrent(api.selectedScrollSnap());
      const currentBook = heroBooks[api.selectedScrollSnap()];
      if (currentBook) {
        setCurrentThemeColor(currentBook.themeColor);
      }
    }
  }, [books]);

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
  const heroBooks = books?.slice(0, 5) || [];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section
        className="w-full transition-all duration-1000 overflow-hidden"
        style={{
          background: currentThemeColor
            ? `linear-gradient(to top, hsl(var(--background)) 20%, hsl(${currentThemeColor}, 0.5) 100%)`
            : 'hsl(var(--background))',
        }}
      >
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 items-center min-h-[70vh]">
            <div className="text-center md:text-left text-primary-foreground py-12">
              <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground">
                Featured Books
              </h1>
              <p className="mt-4 max-w-lg mx-auto md:mx-0 text-lg text-foreground/80">
                Discover worlds of wonder and adventure. Find your next great
                read from our curated collection of featured books.
              </p>
              <Button asChild className="mt-8 bg-primary text-primary-foreground hover:bg-primary/90" size="lg">
                <Link href="/books">See More</Link>
              </Button>
            </div>
            <div className="relative h-96 flex items-center justify-center perspective-1000">
              {isLoadingBooks ? <BookLoader /> : (
                <Carousel
                  setApi={setApi}
                  className="w-full"
                  plugins={[
                    Autoplay({
                      delay: 4000,
                      stopOnInteraction: true,
                      stopOnMouseEnter: true,
                    }),
                  ]}
                  opts={{
                    loop: true,
                    align: 'center',
                  }}
                >
                  <CarouselContent className="-ml-4">
                    {heroBooks.map((book, index) => (
                      <CarouselItem key={book.id} className="basis-1/2 md:basis-1/3 book-slide">
                         <div
                            className={cn(
                              "transition-transform duration-500 ease-in-out book-slide-content",
                              current === index ? 'z-10 scale-100' : 'z-0 scale-75 opacity-50'
                            )}
                          >
                           <div className="relative aspect-[2/3] w-full rounded-md shadow-2xl overflow-hidden book-cover-3d">
                              <Image
                                src={book.imageUrl}
                                alt={book.title}
                                fill
                                className="object-cover rounded-md"
                              />
                           </div>
                         </div>
                      </CarouselItem>
                    ))}
                  </CarouselContent>
                </Carousel>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Featured Books Section */}
      <section className="py-12 md:py-20 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-10">
            Our Bestsellers
          </h2>
          {isLoadingBooks ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
              {[...Array(10)].map((_, i) => (
                <div key={i} className="flex justify-center items-center h-96">
                  <BookLoader />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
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
