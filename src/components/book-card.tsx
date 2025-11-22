
'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Book } from '@/lib/types';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart } from 'lucide-react';
import { useCart } from '@/context/cart-context';
import { useWishlist } from '@/context/wishlist-context';
import { cn } from '@/lib/utils';

interface BookCardProps {
  book: Book;
}

export function BookCard({ book }: BookCardProps) {
  const { addToCart } = useCart();
  const { isBookInWishlist, toggleWishlist } = useWishlist();
  const isInWishlist = isBookInWishlist(book.id);

  const handleAddToCart = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart(book);
  };

  const handleWishlistToggle = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(book);
  };


  return (
    <Card className="group overflow-hidden rounded-lg h-full flex flex-col border shadow-none hover:shadow-md transition-shadow duration-300">
      <Link href={`/books/${book.id}`} className="flex flex-col h-full">
        <div className="relative aspect-[3/4] w-full bg-muted overflow-hidden">
          {book.imageUrl && (
            <Image
              src={book.imageUrl}
              alt={`Cover of ${book.title}`}
              fill
              className="object-cover image-zoom"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            />
          )}
           <Button variant="ghost" size="icon" onClick={handleWishlistToggle} className="absolute top-2 right-2 bg-black/20 hover:bg-black/40 text-white rounded-full">
                <Heart className={cn("h-5 w-5 transition-colors", isInWishlist && 'fill-red-500 text-red-500')} />
                <span className="sr-only">Toggle Wishlist</span>
             </Button>
        </div>
        <CardContent className="p-4 flex-grow flex flex-col text-center">
          <p className="text-sm text-muted-foreground mt-1">{book.author}</p>
          <h3 className="font-headline text-base md:text-lg leading-tight font-semibold flex-grow my-2">{book.title}</h3>
          <p className="text-lg font-bold text-primary">₹{book.price.toFixed(2)}</p>
        </CardContent>
        <CardFooter className="p-2">
            <Button variant="default" className="w-full" onClick={handleAddToCart}>
                Add To Cart
            </Button>
        </CardFooter>
      </Link>
    </Card>
  );
}
