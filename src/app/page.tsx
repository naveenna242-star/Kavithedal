'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { BookCard } from '@/components/book-card';
import { BookLoader } from '@/components/book-loader';
import type { Book, Category } from '@/lib/types';
import { CategoryCard } from '@/components/category-card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import { collection, limit, query } from 'firebase/firestore';
import { sampleCategories } from '@/lib/sample-data';
import { HomeHeader } from '@/components/home-header';

export default function Home() {
  const firestore = useFirestore();

  const booksQuery = useMemoFirebase(() => query(collection(firestore, 'books'), limit(10)), [firestore]);
  const { data: books, isLoading: isLoadingBooks } = useCollection<Book>(booksQuery);

  const categoriesQuery = useMemoFirebase(() => query(collection(firestore, 'categories'), limit(5)), [firestore]);
  const { data: dbCategories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const featuredCategories = dbCategories && dbCategories.length > 0 ? dbCategories : sampleCategories.slice(0, 5);
  const featuredBooks = books?.slice(0, 10) || [];

  return (
    <div className="flex flex-col">
      <section className="relative w-full bg-[#F9F5F0] overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-full bg-no-repeat bg-contain" style={{ backgroundImage: "url('https://storage.googleapis.com/steyostudio-images/booksy_bg_shape.svg')" }}></div>
        <div className="container mx-auto px-4">
          <HomeHeader />
          <div className="relative grid md:grid-cols-2 items-center gap-8 py-12 md:py-24">
            <div className="flex justify-center">
               <Image
                  src="https://storage.googleapis.com/steyostudio-images/booksy_hero_illustration.svg"
                  alt="Book store illustration"
                  width={500}
                  height={400}
                  className="object-contain"
                />
            </div>
            <div className="text-center md:text-left">
              <h1 className="font-headline text-4xl md:text-6xl font-bold text-[#4B3F72]">
                Book Store
              </h1>
              <p className="mt-4 max-w-xl text-lg text-muted-foreground">
                Risus feugiat in ante metus dictum. Aliquet lectus proin nibh nisl. Quis risus sed vulputate odio maecenas.
              </p>
              <Button asChild variant="ghost" className="mt-8 bg-white shadow-sm hover:bg-gray-100 text-lg px-8 py-6 rounded-lg text-[#4B3F72]">
                <Link href="/books">Read</Link>
              </Button>
            </div>
          </div>
        </div>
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
