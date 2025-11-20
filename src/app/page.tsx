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
import { Card, CardContent } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';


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

  const featuredBooks = books?.slice(0, 4) || [];
  const slideshowBooks = books?.slice(0, 5) || [];

  return (
    <div className="flex flex-col">
      <section className="relative w-full h-[60vh] text-white">
        <Carousel 
          className="w-full h-full"
          plugins={[
            Autoplay({
              delay: 5000,
              stopOnInteraction: true,
            }),
          ]}
          opts={{
            loop: true,
          }}
        >
          <CarouselContent>
            {slideshowBooks.map((book) => (
              <CarouselItem key={book.id}>
                <div className="relative w-full h-[60vh]">
                  <Image
                    src={book.imageUrl}
                    alt={`Background for ${book.title}`}
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                    <div className="container mx-auto px-4 flex flex-col md:flex-row items-center gap-8">
                       <div className="md:w-1/3 flex justify-center">
                         <Image
                          src={book.imageUrl}
                          alt={`Cover for ${book.title}`}
                          width={250}
                          height={375}
                          className="object-cover rounded-lg shadow-2xl"
                        />
                       </div>
                       <div className="md:w-2/3 text-center md:text-left">
                          <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight drop-shadow-md">
                            {book.title}
                          </h1>
                          <p className="mt-2 text-lg text-white/90">{book.author}</p>
                          <p className="mt-4 max-w-xl text-md md:text-lg">
                            {book.description}
                          </p>
                          <Button asChild className="mt-8" size="lg">
                              <Link href={`/books/${book.id}`}>Discover Book</Link>
                          </Button>
                       </div>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10 hidden md:flex" />
          <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10 hidden md:flex" />
        </Carousel>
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
