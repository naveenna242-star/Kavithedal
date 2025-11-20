'use client';

import Image from 'next/image';
import Link from 'next/link';

import { Button } from '@/components/ui/button';
import { BookCard } from '@/components/book-card';
import { useCollection, useFirebase, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import type { Book, SlideshowImage } from '@/lib/types';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { BookLoader } from '@/components/book-loader';

export default function Home() {
  const { firestore } = useFirebase();

  const booksQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'books') : null),
    [firestore]
  );
  const { data: books, isLoading: isLoadingBooks } = useCollection<Book>(booksQuery);

  const slideshowImagesQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'slideshowImages') : null),
    [firestore]
  );
  const { data: slideshowImages, isLoading: isLoadingSlideshow } = useCollection<SlideshowImage>(slideshowImagesQuery);


  const featuredBooks = books?.slice(0, 4) || [];

  return (
    <div className="flex flex-col">
      <section className="relative w-full h-[60vh] text-white">
        {isLoadingSlideshow && <div className="absolute inset-0 bg-gray-200 animate-pulse" />}
        {!isLoadingSlideshow && slideshowImages && slideshowImages.length > 0 && (
          <Carousel
            opts={{ loop: true }}
            className="w-full h-full"
          >
            <CarouselContent>
              {slideshowImages.map((image) => (
                <CarouselItem key={image.id}>
                  <div className="relative w-full h-[60vh]">
                    <Image
                      src={image.imageUrl}
                      alt={image.altText}
                      fill
                      className="object-cover"
                      priority
                    />
                     <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-center p-4">
                      <Button asChild className="mt-8" size="lg">
                        <Link href={image.linkUrl || '/books'}>Shop Now</Link>
                      </Button>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="absolute left-4 top-1/2 -translate-y-1/2 z-10" />
            <CarouselNext className="absolute right-4 top-1/2 -translate-y-1/2 z-10" />
          </Carousel>
        )}
         <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center text-center p-4">
          <h1 className="font-headline text-5xl md:text-7xl font-bold tracking-tight drop-shadow-md">
            Literary Emporium
          </h1>
          <p className="mt-4 max-w-2xl text-lg md:text-xl">
            Discover your next favorite book. Explore our vast collection of literary treasures.
          </p>
        </div>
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
