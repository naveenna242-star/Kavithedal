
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
import { sampleCategories } from '@/lib/sample-data';
import { useState, useEffect } from 'react';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';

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
  const { data: dbCategories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const slideshowQuery = useMemoFirebase(() => query(collection(firestore, 'slideshowImages'), limit(5)), [firestore]);
  const { data: slideshowImages, isLoading: isLoadingSlideshow } = useCollection<SlideshowImage>(slideshowQuery);


  const featuredCategories = dbCategories && dbCategories.length > 0 ? dbCategories : sampleCategories.slice(0, 5);
  const featuredBooks = books?.slice(0, 10) || [];
  
  const [activeIndex, setActiveIndex] = useState(0);

  const logoSlideshowImage: SlideshowImage[] = [
    {
      id: 'kavithedal-logo-slide',
      imageUrl: 'https://storage.googleapis.com/steyostudio-images/c88b50f7-58f1-432d-88e8-142278456107.png',
      altText: 'கவித்தேடல் பதிப்பகம்',
    },
  ];

  const displayImages = slideshowImages && slideshowImages.length > 0 ? slideshowImages : logoSlideshowImage;

  useEffect(() => {
    if (displayImages && displayImages.length > 1) {
      const interval = setInterval(() => {
        setActiveIndex((current) => (current + 1) % displayImages.length);
      }, 4000); // Change image every 4 seconds
      return () => clearInterval(interval);
    }
  }, [displayImages]);

  return (
    <div className="flex flex-col">
       <section className="relative w-full h-[60vh] min-h-[400px] md:h-[70vh] flex items-center justify-center overflow-hidden bg-background">
        {isLoadingSlideshow ? (
          <BookLoader />
        ) : (
          <div className="book-gallery">
            {displayImages?.map((image, index) => (
              <div
                key={image.id}
                className="gallery-book-wrapper"
                data-active={index === activeIndex}
                onMouseEnter={() => setActiveIndex(index)}
              >
                <div className="gallery-book-perspective">
                  <div className="gallery-book">
                    <Image
                      src={image.imageUrl}
                      alt={image.altText}
                      fill
                      className="gallery-book-cover"
                      sizes="33vw"
                    />
                     <div className="gallery-book-content">
                        <h2 className="gallery-book-title">{image.altText}</h2>
                        {image.linkUrl && (
                           <Button asChild variant="secondary" size="sm">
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
              {featuredBooks.map((book) => (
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
