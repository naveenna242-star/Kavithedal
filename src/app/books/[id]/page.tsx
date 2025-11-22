
'use client';

import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { sampleReviews } from '@/lib/sample-data';
import type { Book, Review } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { ShoppingCart, Star, BookOpen, Send, Zap } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { BookCard } from '@/components/book-card';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useState, useEffect } from 'react';
import { useCart } from '@/context/cart-context';
import { useDoc, useFirestore, useMemoFirebase, useCollection } from '@/firebase';
import { doc, collection, query, where, limit } from 'firebase/firestore';
import { LoadingSpinner } from '@/components/loading-spinner';
import { BookLoader } from '@/components/book-loader';

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;
  const { toast } = useToast();
  const { addToCart } = useCart();
  const [rating, setRating] = useState(0);

  const firestore = useFirestore();

  const bookRef = useMemoFirebase(() => {
    if (!firestore || !id) return null;
    return doc(firestore, 'books', id as string);
  }, [firestore, id]);

  const { data: book, isLoading: isLoadingBook } = useDoc<Book>(bookRef);

  const relatedBooksQuery = useMemoFirebase(() => {
    if (!firestore || !book || book.categoryIds.length === 0) return null;
    return query(
      collection(firestore, 'books'),
      where('categoryIds', 'array-contains-any', book.categoryIds),
      where('__name__', '!=', book.id),
      limit(5)
    );
  }, [firestore, book]);

  const { data: relatedBooks, isLoading: isLoadingRelated } = useCollection<Book>(relatedBooksQuery);

  const reviews = sampleReviews.filter(r => r.bookId === id);
  const averageRating = reviews.length > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length : 0;

  const handleAddToCart = () => {
    if (!book) return;
    addToCart(book);
  };

  const handleBuyNow = () => {
    if (!book) return;
    addToCart(book);
    router.push('/cart');
  };
  
  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: 'Review Submitted',
      description: 'Thank you for your feedback!',
    });
  };

  if (isLoadingBook) {
    return <LoadingSpinner />;
  }

  if (!book) {
    return (
      <div className="container mx-auto px-4 py-12 md:py-20 text-center">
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
    <div className="container mx-auto px-4 py-12 md:py-20">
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
                <Star key={i} className={`h-5 w-5 ${i < Math.round(averageRating) ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
              ))}
            </div>
            <span className="text-sm text-muted-foreground">({reviews.length} reviews)</span>
          </div>

          {typeof book.discountedPrice === 'number' && (
            <p className="mt-6 text-3xl font-bold text-primary">₹{book.discountedPrice.toFixed(2)}</p>
          )}

          <Separator className="my-8" />

          <div className="prose prose-lg max-w-none text-foreground/80">
            <h2 className="font-headline text-2xl font-bold">Description</h2>
            <p>{book.description}</p>
          </div>

          <div className="flex items-center flex-wrap gap-4 mt-8">
            <Button size="lg" variant="outline" onClick={handleAddToCart}>
              <ShoppingCart className="mr-2 h-5 w-5" />
              Add to Cart
            </Button>
             <Button size="lg" onClick={handleBuyNow}>
                <Zap className="mr-2 h-5 w-5" />
                Buy Now
              </Button>
              <Button asChild size="lg" variant="secondary" disabled={!book.samplePdfUrl}>
                <Link href={book.samplePdfUrl || '#'} target="_blank" aria-disabled={!book.samplePdfUrl} tabIndex={!book.samplePdfUrl ? -1 : undefined}>
                  <BookOpen className="mr-2 h-5 w-5" />
                  View Sample PDF
                </Link>
              </Button>
          </div>
        </div>
      </div>
      
      {/* Reviews Section */}
      <div className="mt-16 md:mt-24">
        <h2 className="font-headline text-3xl font-bold text-center mb-12">Customer Reviews</h2>
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12">
           <div className="space-y-6">
             <h3 className="font-headline text-2xl font-bold">What others are saying</h3>
             {reviews.length > 0 ? (
                reviews.map(review => (
                    <Card key={review.id}>
                        <CardContent className="p-6">
                             <div className="flex items-start space-x-4">
                                <Avatar>
                                    <AvatarImage src={review.avatarUrl} alt={review.reviewer} />
                                    <AvatarFallback>{review.reviewer.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center">
                                        <p className="font-semibold">{review.reviewer}</p>
                                        <div className="flex items-center">
                                             {[...Array(5)].map((_, i) => (
                                                <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                                             ))}
                                        </div>
                                    </div>
                                     <p className="text-sm text-muted-foreground mt-2">{review.comment}</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))
             ) : (
                <p className="text-muted-foreground">No reviews for this book yet. Be the first!</p>
             )}
           </div>
           <div>
            <h3 className="font-headline text-2xl font-bold mb-6">Write a review</h3>
            <Card>
                <CardContent className="p-6">
                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                        <div>
                            <label className="font-medium mb-2 block">Your Rating</label>
                            <div className="flex items-center space-x-1">
                                {[...Array(5)].map((_, i) => (
                                    <button key={i} type="button" onClick={() => setRating(i + 1)}>
                                        <Star className={`h-6 w-6 transition-colors ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 hover:text-yellow-300'}`} />
                                    </button>
                                ))}
                            </div>
                        </div>
                         <div>
                            <label htmlFor="comment" className="font-medium mb-2 block">Your Review</label>
                            <Textarea id="comment" placeholder="Share your thoughts about the book..." required />
                        </div>
                        <Button type="submit" className="w-full">
                            <Send className="mr-2 h-4 w-4"/>
                            Submit Review
                        </Button>
                    </form>
                </CardContent>
            </Card>
           </div>
        </div>
      </div>

      <div className="mt-16 md:mt-24">
        <h2 className="font-headline text-3xl font-bold text-center mb-12">Related Books</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
            {isLoadingRelated ? (
              Array.from({ length: 5 }).map((_, i) => <BookLoader key={i} />)
            ) : relatedBooks && relatedBooks.length > 0 ? (
              relatedBooks.map((relatedBook) => (
                <BookCard key={relatedBook.id} book={relatedBook} />
              ))
            ) : (
              <p>No related books found.</p>
            )}
          </div>
      </div>

    </div>
  );
}
