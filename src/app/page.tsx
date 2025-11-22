
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BookCard } from '@/components/book-card';
import { BookLoader } from '@/components/book-loader';
import type { Book, Category, SlideshowImage } from '@/lib/types';
import { CategoryCard } from '@/components/category-card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, limit, query } from 'firebase/firestore';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel"
import Autoplay from "embla-carousel-autoplay"
import { sampleSlideshowImages } from '@/lib/sample-data';


export default function Home() {
  const firestore = useFirestore();

  const booksQuery = useMemoFirebase(() => query(collection(firestore, 'books'), limit(10)), [firestore]);
  const { data: books, isLoading: isLoadingBooks } = useCollection<Book>(booksQuery);

  const categoriesQuery = useMemoFirebase(() => query(collection(firestore, 'categories'), limit(5)), [firestore]);
  const { data: dbCategories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);
  
  const slideshowQuery = useMemoFirebase(() => query(collection(firestore, 'slideshowImages')), [firestore]);
  const { data: dbSlideshowImages, isLoading: isLoadingSlideshow } = useCollection<SlideshowImage>(slideshowQuery);

  const slideshowImages = dbSlideshowImages && dbSlideshowImages.length > 0 ? dbSlideshowImages : sampleSlideshowImages;
  
  const featuredBooks = books?.slice(0, 10) || [];
  const featuredCategories = dbCategories || [];

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
       <section className="w-full bg-background overflow-hidden border-b">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-2 gap-8 items-center min-h-[70vh] md:min-h-[80vh] py-16">
            <div className="relative w-full aspect-square max-w-md mx-auto md:max-w-lg">
               <Carousel 
                className="w-full h-full"
                plugins={[
                  Autoplay({
                    delay: 4000,
                  }),
                ]}
                opts={{
                  loop: true,
                }}
               >
                <CarouselContent>
                  {slideshowImages.map((image) => (
                    <CarouselItem key={image.id}>
                       <div className="relative aspect-[4/5] w-full overflow-hidden rounded-lg">
                           <Image
                            src={image.imageUrl}
                            alt={image.altText}
                            fill
                            className="object-cover"
                          />
                        </div>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="-left-4" />
                <CarouselNext className="-right-4" />
              </Carousel>
            </div>
            <div className="text-foreground text-center md:text-left relative">
               <div className="absolute -top-12 right-0 md:right-12 h-24 w-24 bg-accent text-accent-foreground rounded-full flex flex-col items-center justify-center -rotate-12">
                  <span className="text-3xl font-bold">10%</span>
                  <span className="text-lg">off</span>
               </div>

              <h1 className="font-headline text-4xl md:text-6xl font-bold tracking-tight text-foreground/90">
                This Month
              </h1>
              <p className="mt-4 max-w-lg mx-auto md:mx-0 text-lg text-muted-foreground">
                Lorem ipsum dolor sit amet, consectetur adipis labore et dolore magna aliqua dolor.
              </p>
              <Button asChild className="mt-8" size="lg" variant="outline">
                <Link href="/books">Read More</Link>
              </Button>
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
