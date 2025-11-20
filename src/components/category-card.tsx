
'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Category } from '@/lib/types';
import { Card } from '@/components/ui/card';

interface CategoryCardProps {
  category: Category;
}

export function CategoryCard({ category }: CategoryCardProps) {
  return (
    <Card className="group book-card overflow-hidden rounded-lg h-full">
      <Link href={`/books?category=${category.id}`} className="flex flex-col h-full">
        <div className="relative aspect-[2/3] w-full bg-muted overflow-hidden">
          {category.imageUrl && (
            <Image
              src={category.imageUrl}
              alt={`Image for ${category.name}`}
              fill
              className="object-cover image-zoom"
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
