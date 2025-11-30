
'use client';

import { useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import type { Book, Review, Category } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { ShoppingCart, Star, BookOpen, Send, Zap, Download } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { BookCard } from '@/components/book-card';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useState } from 'react';
import { useCart } from '@/context/cart-context';
import { useDoc, useFirestore, useMemoFirebase, useCollection, useUser } from '@/firebase';
import { doc, collection, query, where, limit, addDoc } from 'firebase/firestore';
import { LoadingSpinner } from '@/components/loading-spinner';
import { BookLoader } from '@/components/book-loader';
import { formatDistanceToNow } from 'date-fns';
import { Badge } from '@/components/ui/badge';

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { id } = params;
  const { toast } = useToast();
  const { addToCart } = useCart();
  const firestore = useFirestore();
  const { user } = useUser();

  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  const bookRef = useMemoFirebase(() => {
    if (!firestore || !id) return null;
    return doc(firestore, 'books', id as string);
  }, [firestore, id]);
  const { data: book, isLoading: isLoadingBook } = useDoc<Book>(bookRef);

  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore || !book || !book.categoryIds || book.categoryIds.length === 0) return null;
    return query(collection(firestore, 'categories'), where('id', 'in', book.categoryIds));
  }, [firestore, book]);
  const { data: categories, isLoading: isLoadingCategories } = useCollection<Category>(categoriesQuery);

  const reviewsQuery = useMemoFirebase(() => {
    if (!firestore || !id) return null;
    return query(collection(firestore, 'books', id as string, 'reviews'));
  }, [firestore, id]);
  const { data: reviews, isLoading: isLoadingReviews } = useCollection<Review>(reviewsQuery);

  const relatedBooksQuery = useMemoFirebase(() => {
    if (!firestore || !book || !book.categoryIds || book.categoryIds.length === 0) return null;
    return query(
      collection(firestore, 'books'),
      where('categoryIds', 'array-contains-any', book.categoryIds),
      where('__name__', '!=', book.id),
      limit(5)
    );
  }, [firestore, book]);
  const { data: relatedBooks, isLoading: isLoadingRelated } = useCollection<Book>(relatedBooksQuery);
  
  const averageRating = reviews && reviews.length > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length : 0;

  const handleAddToCart = (isEbook = false) => {
    if (!book) return;
    addToCart(book, isEbook);
  };

  const handleBuyNow = (isEbook = false) => {
    if (!book) return;
    addToCart(book, isEbook);
    router.push('/cart');
  };
  
  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Required',
        description: 'You must be logged in to submit a review.',
      });
      router.push(`/login?redirect=/books/${id}`);
      return;
    }

    if (rating === 0 || comment.trim() === '') {
        toast({
            variant: 'destructive',
            title: 'Missing Information',
            description: 'Please provide a rating and a comment.',
        });
        return;
    }

    setIsSubmittingReview(true);
    try {
        const reviewsCollection = collection(firestore, 'books', id as string, 'reviews');
        await addDoc(reviewsCollection, {
            bookId: id,
            userId: user.uid,
            rating: rating,
            comment: comment,
            reviewerName: user.displayName || 'Anonymous',
            reviewerAvatarUrl: user.photoURL || '',
            createdAt: new Date().toISOString(),
        });

        toast({
            title: 'Review Submitted',
            description: 'Thank you for your feedback!',
        });
        setRating(0);
        setComment('');
    } catch (error: any) {
         toast({
            variant: 'destructive',
            title: 'Submission Failed',
            description: error.message || 'Could not submit your review.',
        });
    } finally {
        setIsSubmittingReview(false);
    }
  };

  if (isLoadingBook || isLoadingCategories) {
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
        <div className="md:col-span-1 space-y-8">
            <div className="relative aspect-[2/3] w-full max-w-sm mx-auto rounded-lg shadow-2xl overflow-hidden">
                <Image
                src={book.imageUrl}
                alt={`Front cover of ${book.title}`}
                fill
                className="object-cover"
                sizes="(max-width: 768px) 100vw, 33vw"
                />
            </div>
            {book.imageUrlBack && (
                 <div className="relative aspect-[2/3] w-full max-w-sm mx-auto rounded-lg shadow-2xl overflow-hidden">
                    <Image
                    src={book.imageUrlBack}
                    alt={`Back cover of ${book.title}`}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 33vw"
                    />
                </div>
            )}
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
             {reviews && <span className="text-sm text-muted-foreground">({reviews.length} reviews)</span>}
          </div>

          <div className="mt-6 space-y-2">
            <div>
                <p className='text-sm text-muted-foreground'>Physical Book</p>
                {typeof book.discountedPrice === 'number' && (
                <span className="text-3xl font-bold text-primary">₹{book.discountedPrice.toFixed(2)}</span>
                )}
                {typeof book.mrp === 'number' && typeof book.discountedPrice === 'number' && book.mrp > book.discountedPrice && (
                <span className="ml-3 text-lg text-muted-foreground line-through">₹{book.mrp.toFixed(2)}</span>
                )}
            </div>
            {typeof book.ebookPrice === 'number' && book.ebookPrice > 0 && (
                <div>
                    <p className='text-sm text-muted-foreground'>E-Book</p>
                    <span className="text-3xl font-bold text-primary">₹{book.ebookPrice.toFixed(2)}</span>
                </div>
            )}
          </div>

          <Separator className="my-8" />

          <div className="prose prose-lg max-w-none text-foreground/80">
            <h2 className="font-headline text-2xl font-bold">Description</h2>
            <p>{book.description}</p>
          </div>

          <div className="mt-6 space-y-4 pt-4 border-t">
              <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
                  <div className="font-semibold text-muted-foreground">Pages</div>
                  <div>{book.pages}</div>
                  
                  <div className="font-semibold text-muted-foreground">ISBN</div>
                  <div>{book.isbn}</div>

                  <div className="font-semibold text-muted-foreground">Categories</div>
                  <div className="flex flex-wrap gap-2">
                    {categories?.map(cat => (
                      <Badge key={cat.id} variant="secondary" className="font-normal">
                        <Link href={`/books?category=${cat.id}`} className="hover:underline">
                          {cat.name}
                        </Link>
                      </Badge>
                    ))}
                  </div>
              </div>
          </div>


          <div className="mt-8 space-y-4">
            <h3 className="font-headline text-xl font-bold">Purchase Options</h3>
            {/* Physical Book Options */}
            <Card>
              <CardContent className="p-4 flex items-center justify-between">
                <div>
                  <p className="font-semibold">Physical Book</p>
                  <p className="text-sm text-muted-foreground">Get a hardcover/paperback copy delivered.</p>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="outline" onClick={() => handleAddToCart(false)}>
                    <ShoppingCart className="mr-2 h-4 w-4" /> Add to Cart
                  </Button>
                  <Button onClick={() => handleBuyNow(false)}>
                    <Zap className="mr-2 h-4 w-4" /> Buy Now
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* E-Book Options */}
            {typeof book.ebookPrice === 'number' && book.ebookPrice > 0 && (
              <Card>
                <CardContent className="p-4 flex items-center justify-between">
                  <div>
                    <p className="font-semibold">E-Book</p>
                    <p className="text-sm text-muted-foreground">Instant download, read anywhere.</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button variant="outline" onClick={() => handleAddToCart(true)}>
                      <ShoppingCart className="mr-2 h-4 w-4" /> Add to Cart
                    </Button>
                    <Button onClick={() => handleBuyNow(true)}>
                      <Download className="mr-2 h-4 w-4" /> Buy Now
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )}

             {/* Sample and Full Ebook links */}
            <div className="flex items-center gap-4 pt-4">
               <Button asChild variant="secondary" disabled={!book.samplePdfUrl}>
                <Link href={book.samplePdfUrl || '#'} target="_blank" aria-disabled={!book.samplePdfUrl} tabIndex={!book.samplePdfUrl ? -1 : undefined}>
                  <BookOpen className="mr-2 h-5 w-5" />
                  View Sample
                </Link>
              </Button>
              <Button asChild variant="secondary" disabled={!book.ebookPdfUrl}>
                <Link href={book.ebookPdfUrl || '#'} target="_blank" aria-disabled={!book.ebookPdfUrl} tabIndex={!book.ebookPdfUrl ? -1 : undefined}>
                  <Download className="mr-2 h-5 w-5" />
                  Access Full E-book (for purchasers)
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Reviews Section */}
      <div className="mt-16 md:mt-24">
        <h2 className="font-headline text-3xl font-bold text-center mb-12">Customer Reviews</h2>
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-12">
           <div className="space-y-6">
             <h3 className="font-headline text-2xl font-bold">What others are saying</h3>
             {isLoadingReviews ? <LoadingSpinner /> : reviews && reviews.length > 0 ? (
                reviews.map(review => (
                    <Card key={review.id}>
                        <CardContent className="p-6">
                             <div className="flex items-start space-x-4">
                                <Avatar>
                                    <AvatarImage src={review.reviewerAvatarUrl} alt={review.reviewerName} />
                                    <AvatarFallback>{review.reviewerName.charAt(0)}</AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <div className="flex justify-between items-center">
                                        <p className="font-semibold">{review.reviewerName}</p>
                                        <div className="flex items-center">
                                             {[...Array(5)].map((_, i) => (
                                                <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300'}`} />
                                             ))}
                                        </div>
                                    </div>
                                     <p className="text-xs text-muted-foreground mt-1">
                                      {formatDistanceToNow(new Date(review.createdAt), { addSuffix: true })}
                                    </p>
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
                                    <button key={i} type="button" onClick={() => setRating(i + 1)} disabled={isSubmittingReview}>
                                        <Star className={`h-6 w-6 transition-colors ${i < rating ? 'text-yellow-400 fill-yellow-400' : 'text-gray-300 hover:text-yellow-300'}`} />
                                    </button>
                                ))}
                            </div>
                        </div>
                         <div>
                            <label htmlFor="comment" className="font-medium mb-2 block">Your Review</label>
                            <Textarea 
                                id="comment" 
                                placeholder="Share your thoughts about the book..." 
                                required 
                                value={comment}
                                onChange={(e) => setComment(e.target.value)}
                                disabled={isSubmittingReview}
                             />
                        </div>
                        <Button type="submit" className="w-full" disabled={isSubmittingReview}>
                            {isSubmittingReview ? 'Submitting...' : <><Send className="mr-2 h-4 w-4"/> Submit Review</>}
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
