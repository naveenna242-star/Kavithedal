'use client';

import { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import type { Category } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { sampleCategories } from '@/lib/sample-data';
import { CategoryCard } from '@/components/category-card';

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate fetching data
    setTimeout(() => {
      setCategories(sampleCategories);
      setIsLoading(false);
    }, 500);
  }, []);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="font-headline text-4xl md:text-5xl font-bold">Book Categories</h1>
        <p className="mt-2 text-lg text-muted-foreground">Explore worlds, one genre at a time.</p>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-96 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
          {categories?.map((category) => (
            <CategoryCard key={category.id} category={category} />
          ))}
        </div>
      )}
    </div>
  );
}
