'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Book } from '@/lib/types';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { ShoppingCart } from 'lucide-react';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const { toast } = useToast();

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    // Add to cart logic will go here
    console.log(`Add ${book.title} to cart`);
    toast({
      title: 'Added to Cart',
      description: `${book.title} has been added to your cart.`,
    });
  };

  return (
    <Card className="group overflow-hidden rounded-lg transition-all duration-300 ease-in-out hover:shadow-xl hover:-translate-y-1">
      <Link href={`/books/${book.id}`} className="flex flex-col h-full">
        <div className="relative aspect-[2/3] w-full bg-muted">
          {book.imageUrl && (
            <Image
              src={book.imageUrl}
              alt={`Cover of ${book.title}`}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          )}
        </div>
        <CardContent className="p-4 flex-grow flex flex-col">
          <h3 className="font-headline text-lg leading-tight font-semibold flex-grow">{book.title}</h3>
          <p className="text-sm text-muted-foreground mt-1">{book.author}</p>
          <div className="flex justify-between items-end mt-4">
             <p className="text-lg font-bold text-primary">${book.price.toFixed(2)}</p>
             <Button variant="outline" size="icon" onClick={handleAddToCart}>
                <ShoppingCart className="h-4 w-4" />
                <span className="sr-only">Add to Cart</span>
             </Button>
          </div>
        </CardContent>
      </Link>
    </Card>
  );
}
