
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
import { cn } from '@/lib/utils';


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
    return null; 
  }
  
  const duplicatedAuthors = authors.length > 0 ? [...authors, ...authors, ...authors] : [];

  return (
    <section className="py-12 md:py-16 bg-background">
      <div className="container mx-auto px-4">
        <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-12">
          Featured Authors
        </h2>
        <div className="w-full inline-flex flex-nowrap overflow-hidden [mask-image:_linear-gradient(to_right,transparent_0,_black_128px,_black_calc(100%-200px),transparent_100%)]">
            <ul className="flex items-center justify-center md:justify-start [&_li]:mx-8 [&_img]:max-w-none animate-infinite-scroll">
                {duplicatedAuthors.map((author, index) => (
                   <li key={`${author.id}-${index}`}>
                     <Link href={`/books?search=${encodeURIComponent(author.name)}`} className="group">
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
                   </li>
                ))}
            </ul>
             <ul className="flex items-center justify-center md:justify-start [&_li]:mx-8 [&_img]:max-w-none animate-infinite-scroll" aria-hidden="true">
                {duplicatedAuthors.map((author, index) => (
                   <li key={`${author.id}-dup-${index}`}>
                     <Link href={`/books?search=${encodeURIComponent(author.name)}`} className="group">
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
                   </li>
                ))}
            </ul>
        </div>
      </div>
    </section>
  );
}


export default function Home() {
  const firestore = useFirestore();

  const booksQuery = useMemoFirebase(() => query(collection(firestore, 'books'), limit(10)), [firestore]);
  const { data: books, isLoading: isLoadingBooks } = useCollection<Book>(booksQuery);

  const categoriesQuery = useMemoFirebase(() => query(collection(firestore, 'categories'), limit(10)), [firestore]);
  const { data: featuredCategories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const slideshowQuery = useMemoFirebase(() => query(collection(firestore, 'slideshowImages'), limit(5)), [firestore]);
  const { data: slideshowImages, isLoading: isLoadingSlideshow } = useCollection<SlideshowImage>(slideshowQuery);
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    if (!slideshowImages || slideshowImages.length === 0) return;

    const interval = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slideshowImages.length);
    }, 5000);

    return () => clearInterval(interval);
  }, [slideshowImages]);

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="relative w-full h-[60vh] min-h-[400px] md:h-[70vh] flex items-center justify-center overflow-hidden bg-background">
        <div className="absolute inset-0 bg-gradient-to-br from-background via-transparent to-background z-10" />

        {isLoadingSlideshow ? (
          <BookLoader />
        ) : (
          <div className="book-gallery h-full w-full">
            {slideshowImages?.map((image, i) => (
              <div
                key={image.id}
                className="gallery-book-wrapper"
                data-active={i === activeSlide}
                onMouseEnter={() => setActiveSlide(i)}
              >
                <div className="gallery-book-perspective">
                  <div className="gallery-book">
                    <Image
                      src={image.imageUrl}
                      alt={image.altText}
                      fill
                      className="gallery-book-cover"
                      priority={i === 0}
                    />
                    <div className="gallery-book-content">
                      <h2 className="gallery-book-title">{image.altText}</h2>
                      {image.linkUrl && (
                        <Button asChild variant="secondary">
                          <Link href={image.linkUrl}>View Details</Link>
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <PinnedAuthorsSection />

      {/* Categories Section */}
      <section className="py-12 md:py-20 bg-secondary/50">
        <div className="container mx-auto px-4">
          <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-12">
            Explore by Category
          </h2>
          {isLoadingCategories ? (
             <div className="w-full inline-flex flex-nowrap overflow-hidden [mask-image:_linear-gradient(to_right,transparent_0,_black_128px,_black_calc(100%-200px),transparent_100%)]">
                 <ul className="flex items-center justify-center md:justify-start [&_li]:mx-4 animate-infinite-scroll">
                    {[...Array(6)].map((_, i) => (
                      <li key={i}><div className="w-[180px] h-[270px] bg-muted rounded-lg" /></li>
                    ))}
                 </ul>
             </div>
          ) : (
             <div className="w-full inline-flex flex-nowrap overflow-hidden [mask-image:_linear-gradient(to_right,transparent_0,_black_128px,_black_calc(100%-200px),transparent_100%)]">
                <ul className="flex items-center justify-center md:justify-start [&_li]:mx-4 animate-infinite-scroll">
                    {featuredCategories?.map((category) => (
                        <li key={category.id} className="w-[180px]">
                            <CategoryCard category={category} />
                        </li>
                    ))}
                </ul>
                <ul className="flex items-center justify-center md:justify-start [&_li]:mx-4 animate-infinite-scroll" aria-hidden="true">
                    {featuredCategories?.map((category) => (
                        <li key={`${category.id}-dup`} className="w-[180px]">
                            <CategoryCard category={category} />
                        </li>
                    ))}
                </ul>
            </div>
          )}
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
