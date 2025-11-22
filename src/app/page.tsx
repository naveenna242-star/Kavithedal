'use client';

import Image from 'next/image';
import Link from 'next/link';
import Autoplay from "embla-carousel-autoplay"
import { Button } from '@/components/ui/button';
import { BookCard } from '@/components/book-card';
import { BookLoader } from '@/components/book-loader';
import type { Book, Category, SlideshowImage } from '@/lib/types';
import { CategoryCard } from '@/components/category-card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, limit, query } from 'firebase/firestore';
import { sampleCategories, sampleSlideshowImages } from '@/lib/sample-data';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';
import { Skeleton } from '@/components/ui/skeleton';

export default function Home() {
  const firestore = useFirestore();

  const booksQuery = useMemoFirebase(() => query(collection(firestore, 'books'), limit(10)), [firestore]);
  const { data: books, isLoading: isLoadingBooks } = useCollection<Book>(booksQuery);

  const categoriesQuery = useMemoFirebase(() => query(collection(firestore, 'categories'), limit(5)), [firestore]);
  const { data: dbCategories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const slideshowQuery = useMemoFirebase(() => collection(firestore, 'slideshowImages'), [firestore]);
  const { data: dbSlideshowImages, isLoading: isLoadingSlideshow } = useCollection<SlideshowImage>(slideshowQuery);

  const slideshowImages = dbSlideshowImages && dbSlideshowImages.length > 0 ? dbSlideshowImages : sampleSlideshowImages;
  const featuredCategories = dbCategories && dbCategories.length > 0 ? dbCategories : sampleCategories.slice(0, 5);
  const featuredBooks = books?.slice(0, 10) || [];

  return (
    <div className="flex flex-col">
      <section className="relative h-[60vh] md:h-[80vh] w-full bg-background">
        {isLoadingSlideshow ? (
          <Skeleton className="w-full h-full" />
        ) : (
          <Carousel
            className="w-full h-full embla"
            plugins={[
              Autoplay({
                delay: 5000,
              }),
            ]}
            opts={{
              align: "start",
              loop: true,
            }}
          >
            <CarouselContent className="h-full">
              {slideshowImages.map((slide) => (
                <CarouselItem key={slide.id} className="h-full">
                  <div className="relative w-full h-full">
                    <Image
                      src={slide.imageUrl}
                      alt={slide.altText}
                      fill
                      className="object-cover opacity-20"
                      priority
                    />
                    <div className="absolute inset-0 flex items-center justify-center">
                       <div className="text-center px-4 text-foreground">
                          <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight">
                            Find Your Next Story
                          </h1>
                          <p className="mt-4 max-w-xl text-lg text-foreground/80">
                            Discover worlds of wonder, page by page. Your next great read awaits.
                          </p>
                          <Button asChild size="lg" className="mt-8">
                            <Link href={slide.linkUrl || '/books'}>Explore Now</Link>
                          </Button>
                        </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
            <CarouselPrevious className="embla__nav-button embla__nav-button--prev" />
            <CarouselNext className="embla__nav-button embla__nav-button--next" />
          </Carousel>
        )}
      </section>

      {/* Categories Section */}
      <section className="py-12 md:py-20 bg-background">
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
      <section className="py-12 md:py-20 bg-secondary/50">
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
