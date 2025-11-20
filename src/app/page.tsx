'use client';

import Image from 'next/image';
import Link from 'next/link';
import Autoplay from "embla-carousel-autoplay";

import { Button } from '@/components/ui/button';
import { BookCard } from '@/components/book-card';
import { BookLoader } from '@/components/book-loader';
import { sampleBooks } from '@/lib/sample-data';
import { useState, useEffect } from 'react';
import type { Book } from '@/lib/types';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

export default function Home() {
  const [isLoadingBooks, setIsLoadingBooks] = useState(true);
  const [books, setBooks] = useState<Book[]>([]);

  useEffect(() => {
    // Simulate fetching data
    setTimeout(() => {
      setBooks(sampleBooks);
      setIsLoadingBooks(false);
    }, 1000);
  }, []);

  const featuredBooks = books?.slice(0, 10) || [];
  const heroBooks = books?.slice(0, 5) || [];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="w-full animated-gradient">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 items-center min-h-[60vh]">
            <div className="text-center md:text-left text-primary-foreground py-12">
              <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-white">
                Featured Books
              </h1>
              <p className="mt-4 max-w-lg mx-auto md:mx-0 text-lg text-white/80">
                Discover worlds of wonder and adventure. Find your next great read from our curated collection of featured books.
              </p>
              <Button asChild className="mt-8 bg-white text-primary hover:bg-white/90" size="lg">
                <Link href="/books">See More</Link>
              </Button>
            </div>
            <div className="relative h-96 flex items-center justify-center">
              <Carousel 
                className="w-full max-w-[15rem]"
                plugins={[
                  Autoplay({
                    delay: 2000,
                    stopOnInteraction: false,
                    stopOnMouseEnter: true,
                  }),
                ]}
              >
                <CarouselContent>
                  {heroBooks.map((book) => (
                    <CarouselItem key={book.id}>
                      <div className="p-1">
                        <div className="relative aspect-[2/3] w-full rounded-md shadow-2xl">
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
