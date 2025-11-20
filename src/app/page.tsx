'use client';

import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { BookCard } from '@/components/book-card';
import { BookLoader } from '@/components/book-loader';
import { sampleBooks, sampleCategories } from '@/lib/sample-data';
import { useState, useEffect, useRef } from 'react';
import type { Book, Category } from '@/lib/types';
import { Card } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';

const categoryImages: { [key: string]: string } = {
  'Classic Literature': 'https://picsum.photos/seed/cat1/400/500',
  'Dystopian Fiction': 'https://picsum.photos/seed/cat2/400/500',
  'Coming-of-Age': 'https://picsum.photos/seed/cat3/400/500',
  'Romance': 'https://picsum.photos/seed/cat4/400/500',
  'Adventure': 'https://picsum.photos/seed/cat5/400/500',
  'Fantasy': 'https://picsum.photos/seed/cat6/400/500',
  'Gothic Fiction': 'https://picsum.photos/seed/cat7/400/500',
  'Science Fiction': 'https://picsum.photos/seed/cat8/400/500',
};

export default function Home() {
  const [isLoadingBooks, setIsLoadingBooks] = useState(true);
  const [books, setBooks] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const autoplayPlugin = useRef(Autoplay({ delay: 5000, stopOnInteraction: true }));

  useEffect(() => {
    // Simulate fetching data
    setTimeout(() => {
      setBooks(sampleBooks);
      setCategories(sampleCategories);
      setIsLoadingBooks(false);
    }, 1000);
  }, []);

  const featuredBooks = books?.slice(0, 5) || [];
  const slideshowBooks = books?.slice(0, 5) || [];

  return (
    <div className="flex flex-col">
      {/* Hero Slideshow Section */}
      <section className="w-full">
        <Carousel
          plugins={[autoplayPlugin.current]}
          className="w-full"
          onMouseEnter={autoplayPlugin.current.stop}
          onMouseLeave={autoplayPlugin.current.reset}
        >
          <CarouselContent>
            {slideshowBooks.map((book) => (
              <CarouselItem key={book.id}>
                <div className="relative w-full h-[60vh] md:h-[70vh]">
                  <Image
                    src={book.imageUrl}
                    alt={`Slide for ${book.title}`}
                    fill
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0 bg-black/50" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="container mx-auto px-4 text-center text-white">
                      <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight">
                        {book.title}
                      </h1>
                      <p className="mt-4 max-w-xl mx-auto text-lg text-white/80">
                        by {book.author}
                      </p>
                      <Button asChild className="mt-8" size="lg">
                        <Link href={`/books/${book.id}`}>View Book</Link>
                      </Button>
                    </div>
                  </div>
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
        </Carousel>
      </section>

      {/* Welcome Section */}
      <section className="py-12 md:py-20">
        <div className="container mx-auto px-4 text-center">
          <h2 className="font-headline text-3xl md:text-4xl font-bold mb-4">
            Welcome to Kavithedal
          </h2>
          <p className="max-w-3xl mx-auto text-muted-foreground">
            More than just a bookstore, we're a community of passionate readers.
            We believe in the power of stories to connect us, to challenge our
            perspectives, and to make us dream. We're dedicated to curating a
            diverse collection of books that reflects the richness of the human
            experience.
          </p>
        </div>
      </section>

      {/* Categories Section */}
      <section className="pb-12 md:pb-20">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-10">
            Shop by Category
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-4 gap-4 md:gap-6">
            {sampleCategories.slice(0, 4).map((category) => (
              <Link href={`/books?category=${category.id}`} key={category.id}>
                <Card className="group relative overflow-hidden rounded-lg h-64 md:h-80 transition-all duration-300 ease-in-out hover:shadow-xl">
                  <Image
                    src={
                      categoryImages[category.name] ||
                      'https://picsum.photos/seed/default/400/500'
                    }
                    alt={category.name}
                    fill
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-black/40" />
                  <div className="absolute bottom-0 left-0 p-4">
                    <h3 className="text-white font-headline text-lg md:text-xl font-bold">
                      {category.name}
                    </h3>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Books Section */}
      <section className="py-12 md:py-20 bg-secondary/50">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-10">
            Featured Books
          </h2>
          {isLoadingBooks ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8">
              {[...Array(5)].map((_, i) => (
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
