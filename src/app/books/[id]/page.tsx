'use client';

import { useParams } from 'next/navigation';
import Image from 'next/image';
import { sampleBooks } from '@/lib/sample-data';
import type { Book } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { ShoppingCart, Star, BookOpen } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { BookCard } from '@/components/book-card';
import Link from 'next/link';

export default function BookDetailPage() {
  const params = useParams();
  const { id } = params;
  const { toast } = useToast();

  const book: Book | undefined = sampleBooks.find((b) => b.id === id);

  const relatedBooks = book
    ? sampleBooks.filter((b) => b.categoryId === book.categoryId && b.id !== book.id).slice(0, 5)
    : [];

  const handleAddToCart = () => {
    if (!book) return;
    console.log(`Add ${book.title} to cart`);
    toast({
      title: 'Added to Cart',
      description: `${book.title} has been added to your cart.`,
    });
  };

  if (!book) {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <BookOpen className="mx-auto h-16 w-16 text-muted-foreground" />
        <h1 className="mt-6 font-headline text-3xl font-bold">Book Not Found</h1>
        <p className="mt-2 text-lg text-muted-foreground">Sorry, we couldn't find the book you were looking for.</p>
        <Button asChild className="mt-6">
          <Link href="/books">Back to Collection</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid md:grid-cols-3 gap-8 md:gap-12">
        <div className="md:col-span-1">
          <div className="relative aspect-[2/3] w-full max-w-sm mx-auto rounded-lg shadow-2xl overflow-hidden">
            <Image
              src={book.imageUrl}
              alt={`Cover of ${book.title}`}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 33vw"
            />
          </div>
        </div>

        <div className="md:col-span-2">
          <h1 className="font-headline text-4xl md:text-5xl font-bold">{book.title}</h1>
          <p className="mt-2 text-xl text-muted-foreground">by {book.author}</p>
          
          <div className="flex items-center mt-4 space-x-2">
            <div className="flex items-center">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`h-5 w-5 ${i < 4 ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">(123 reviews)</span>
          </div>

          <p className="mt-6 text-3xl font-bold text-primary">${book.price.toFixed(2)}</p>

          <Separator className="my-8" />

          <div className="prose prose-lg max-w-none text-foreground/80">
            <h2 className="font-headline text-2xl font-bold">Description</h2>
            <p>{book.description}</p>
          </div>

          <Button size="lg" className="mt-8" onClick={handleAddToCart}>
            <ShoppingCart className="mr-2 h-5 w-5" />
            Add to Cart
          </Button>
        </div>
      </div>
      
      <div className="mt-16 md:mt-24">
        <h2 className="font-headline text-3xl font-bold text-center mb-10">Related Books</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
            {relatedBooks.map((relatedBook) => (
              <BookCard key={relatedBook.id} book={relatedBook} />
            ))}
          </div>
      </div>

    </div>
  );
}
