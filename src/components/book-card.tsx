
'use client';

import Image from 'next/image';
import Link from 'next/link';
import type { Book } from '@/lib/types';
import { Card, CardContent, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, ShoppingCart } from 'lucide-react';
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
    <Card className="group book-card overflow-hidden rounded-lg h-full flex flex-col border shadow-sm hover:shadow-xl transition-all duration-300">
      <Link href={`/books/${book.id}`} className="flex flex-col h-full">
        <div className="relative aspect-[2/3] w-full bg-muted overflow-hidden">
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
          <p className="text-lg font-bold text-primary">
            {typeof book.discountedPrice === 'number' ? `₹${book.discountedPrice.toFixed(2)}` : 'N/A'}
          </p>
        </CardContent>
        <CardFooter className="p-2 border-t mt-auto">
          <Button variant="ghost" className="w-full" onClick={handleAddToCart}>
              <ShoppingCart className="mr-2 h-4 w-4"/>
              Add To Cart
          </Button>
        </CardFooter>
      </Link>
    </Card>
  );
}

    