
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BookCard } from '@/components/book-card';
import { BookLoader } from '@/components/book-loader';
import type { Book, Category, SlideshowImage, PinnedAuthor } from '@/lib/types';
import { CategoryCard } from '@/components/category-card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, limit, query } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Card, CardContent } from '@/components/ui/card';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";


function PinnedAuthorsSection() {
  const firestore = useFirestore();
  const authorsQuery = useMemoFirebase(() => query(collection(firestore, 'pinnedAuthors'), limit(12)), [firestore]);
  const { data: authors, isLoading } = useCollection<PinnedAuthor>(authorsQuery);

  if (isLoading) {
    return (
      <div className="container mx-auto px-4">
        <div className="flex gap-8 md:gap-12 overflow-x-auto pb-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="flex flex-col items-center gap-2 flex-shrink-0">
              <div className="w-24 h-24 md:w-32 md:h-32 bg-muted rounded-full animate-pulse" />
              <div className="w-20 h-4 bg-muted rounded animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!authors || authors.length === 0) {
    return null; // Don't render the section if there are no pinned authors
  }

  return (
    <section className="py-12 md:py-16 bg-background">
      <div className="container mx-auto px-4">
        <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-12">
          Featured Authors
        </h2>
        <ScrollArea className="w-full whitespace-nowrap">
            <div className="flex w-max space-x-8 pb-4">
            {authors.map((author) => (
                <Link key={author.id} href={`/books?search=${encodeURIComponent(author.name)}`} className="group">
                    <div className="flex flex-col items-center text-center gap-3 w-32">
                    <div className="relative w-24 h-24 md:w-32 md:h-32 rounded-full overflow-hidden shadow-lg border-2 border-primary/20 group-hover:border-primary transition-all duration-300 transform group-hover:scale-105">
                        <Image
                        src={author.imageUrl}
                        alt={author.name}
                        fill
                        className="object-cover"
                        sizes="128px"
                        />
                    </div>
                    <p className="font-medium text-sm md:text-base group-hover:text-primary transition-colors">{author.name}</p>
                    </div>
                </Link>
            ))}
            </div>
            <ScrollBar orientation="horizontal" />
        </ScrollArea>
      </div>
    </section>
  );
}


export default function Home() {
  const firestore = useFirestore();

  const booksQuery = useMemoFirebase(() => query(collection(firestore, 'books'), limit(10)), [firestore]);
  const { data: books, isLoading: isLoadingBooks } = useCollection<Book>(booksQuery);

  const categoriesQuery = useMemoFirebase(() => query(collection(firestore, 'categories'), limit(5)), [firestore]);
  const { data: featuredCategories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const slideshowQuery = useMemoFirebase(() => query(collection(firestore, 'slideshowImages'), limit(5)), [firestore]);
  const { data: slideshowImages, isLoading: isLoadingSlideshow } = useCollection<SlideshowImage>(slideshowQuery);

  return (
    <div className="flex flex-col">
       <section className="relative w-full h-[60vh] min-h-[400px] md:h-[70vh] flex items-center justify-center overflow-hidden bg-background">
        {isLoadingSlideshow ? (
          <BookLoader />
        ) : (
          <Carousel 
            className="w-full h-full"
            plugins={[Autoplay({ delay: 4000, stopOnInteraction: true })]}
            opts={{ loop: true }}
          >
            <CarouselContent>
              {slideshowImages?.map((image) => (
                <CarouselItem key={image.id}>
                  <div className="relative h-[60vh] min-h-[400px] md:h-[70vh]">
                    <Image
                      src={image.imageUrl}
                      alt={image.altText}
                      fill
                      className="object-cover"
                      priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end">
                      <div className="container mx-auto px-4 pb-12 text-white">
                        <h2 className="font-headline text-3xl md:text-5xl font-bold mb-4">{image.altText}</h2>
                        {image.linkUrl && (
                          <Button asChild variant="secondary">
                            <Link href={image.linkUrl}>View Details</Link>
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 text-white bg-black/30 hover:bg-black/50 border-none" />
            <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 text-white bg-black/30 hover:bg-black/50 border-none" />
          </Carousel>
        )}
      </section>

      <PinnedAuthorsSection />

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
              featuredCategories?.map((category) => (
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
              {books?.map((book) => (
                <BookCard key={book.id} book={book} />
              ))}
            </div>
          )}
          <div className="text-center mt-12">
            <Button asChild variant="premium">
              <Link href="/books">View All Books</Link>
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}
