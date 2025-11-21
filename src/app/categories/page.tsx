
'use client';

import { CategoryCard } from '@/components/category-card';
import { useCollection, useFirestore, useMemoFirebase } from '@/firebase';
import type { Category } from '@/lib/types';
import { collection } from 'firebase/firestore';
import { Skeleton } from '@/components/ui/skeleton';
import { sampleCategories } from '@/lib/sample-data';

export default function CategoriesPage() {
  const firestore = useFirestore();

  const categoriesQuery = useMemoFirebase(() => collection(firestore, 'categories'), [firestore]);
  const { data: dbCategories, isLoading } = useCollection<Category>(categoriesQuery);

  const categories = dbCategories && dbCategories.length > 0 ? dbCategories : sampleCategories;

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-bold">Book Categories</h1>
        <p className="mt-2 text-lg text-muted-foreground">Explore worlds, one genre at a time.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
          {Array.from({ length: 10 }).map((_, i) => (
             <div key={i} className="flex justify-center items-center h-full">
                <Skeleton className="h-96 w-full" />
              </div>
          ))}
        </div>
      ) : categories && categories.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6 md:gap-8">
          {categories.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      ) : (
         <div className="text-center py-20">
            <p className="text-xl text-muted-foreground">No categories found.</p>
          </div>
      )}
    </div>
  );
}
