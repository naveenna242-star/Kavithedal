'use client';

import Image from 'next/image';
import Link from 'next/link';
import Autoplay from 'embla-carousel-autoplay';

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
  type CarouselApi,
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, BookText, Drama, Globe, Heart, Rocket, Skull, Compass, Landmark } from 'lucide-react';

const categoryIcons: { [key: string]: React.ElementType } = {
  'Classic Literature': Landmark,
  'Dystopian Fiction': Globe,
  'Coming-of-Age': Drama,
  'Romance': Heart,
  'Adventure': Compass,
  'Fantasy': Rocket,
  'Gothic Fiction': Skull,
  'Science Fiction': Rocket,
  'Default': BookText,
};

export default function Home() {
  const [isLoadingBooks, setIsLoadingBooks] = useState(true);
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const [currentThemeColor, setCurrentThemeColor] = useState<string | undefined>(undefined);

  useEffect(() => {
    // Simulate fetching data
    setTimeout(() => {
      setBooks(sampleBooks);
      setCategories(sampleCategories);
      setIsLoadingBooks(false);
      if (sampleBooks.length > 0) {
        setCurrentThemeColor(sampleBooks[0].themeColor);
      }
    }, 1000);
  }, []);

  const heroBooks = books?.slice(0, 5) || [];

  const handleSlideChange = useCallback((api: CarouselApi) => {
    if (api && heroBooks.length > 0) {
      const selectedIndex = api.selectedScrollSnap();
      setCurrent(selectedIndex);
      const currentBook = heroBooks[selectedIndex];
      if (currentBook) {
        setCurrentThemeColor(currentBook.themeColor);
      }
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
  const featuredCategories = categories?.slice(0, 8) || [];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section
        className="w-full transition-colors duration-1000 overflow-hidden"
        style={{
          background: currentThemeColor
            ? `linear-gradient(to top, hsl(var(--background)) 20%, hsl(${currentThemeColor}))`
            : 'hsl(var(--background))',
        }}
      >
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 items-center min-h-[70vh]">
            <div className="text-center md:text-left py-12">
              <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground">
                Featured Books
              </h1>
              <p className="mt-4 max-w-lg mx-auto md:mx-0 text-lg text-foreground/80">
                Discover worlds of wonder and adventure. Find your next great
                read from our curated collection of featured books.
              </p>
              <Button asChild className="mt-8" size="lg">
                <Link href="/books">See More</Link>
              </Button>
            </div>
            <div className="relative h-96 flex items-center justify-center">
              {isLoadingBooks ? <BookLoader /> : (
                <Carousel
                  setApi={setApi}
                  className="w-full max-w-md"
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
                </Carousel>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Categories Section */}
      <section className="py-12 md:py-20 bg-background">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-10">
            Shop by Category
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {featuredCategories.map((category) => {
              const Icon = categoryIcons[category.name] || categoryIcons['Default'];
              return (
                <Link href={`/books?category=${category.id}`} key={category.id}>
                  <Card className="group h-full transition-all duration-300 ease-in-out hover:shadow-xl hover:border-primary hover:-translate-y-1">
                    <CardHeader className="flex flex-row items-center justify-between space-y-0">
                      <div className="flex items-center space-x-4">
                        <div className="p-3 rounded-full bg-primary/10 text-primary">
                          <Icon className="h-6 w-6" />
                        </div>
                        <CardTitle className="font-body text-lg font-bold">{category.name}</CardTitle>
                      </div>
                      <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                    </CardHeader>
                  </Card>
                </Link>
              );
            })}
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
