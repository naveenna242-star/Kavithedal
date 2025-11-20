'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Category } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Card className="group overflow-hidden rounded-lg transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
      <Link href={`/books?category=${category.id}`} className="flex flex-col h-full">
        <div className="relative aspect-[2/3] w-full bg-muted">
          {category.imageUrl && (
            <Image
              src={category.imageUrl}
              alt={`Image for ${category.name}`}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-0 left-0 p-4">
             <h3 className="font-headline text-lg leading-tight font-semibold text-white">{category.name}</h3>
          </div>
        </div>
      </Link>
    </Card>
  );
}
