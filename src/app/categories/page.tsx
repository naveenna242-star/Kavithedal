'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, BookText, Drama, Globe, Heart, Rocket, Skull, Compass, Landmark } from 'lucide-react';
import type { Category } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';
import { sampleCategories } from '@/lib/sample-data';

const categoryIcons: { [key: string]: React.ElementType } = {
  'Classic Literature': Landmark,
  'Dystopian Fiction': Globe,
  'Coming-of-Age': Drama,
  'Romance': Heart,
  'Adventure': Compass,
  'Fantasy': Rocket,
  'Gothic Fiction': Skull,
  'Science Fiction': Rocket,
  'Default': BookText,
};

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
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories?.map((category) => {
            const Icon = categoryIcons[category.name] || categoryIcons['Default'];
            return (
              <Link href={`/books?category=${category.id}`} key={category.id}>
                <Card className="group h-full transition-all duration-300 ease-in-out hover:shadow-xl hover:border-primary hover:-translate-y-1">
                  <CardHeader className="flex flex-row items-center justify-between space-y-0">
                    <div className="flex items-center space-x-4">
                      <div className="p-3 rounded-full bg-primary/10 text-primary">
                        <Icon className="h-6 w-6" />
                      </div>
                      <CardTitle className="font-body text-lg font-bold">{category.name}</CardTitle>
                    </div>
                    <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                  </CardHeader>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
