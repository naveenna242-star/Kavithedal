'use client';

import { useState, useEffect } from 'react';
import { getPersonalizedRecommendations } from '@/ai/flows/personalized-book-recommendations';
import type { Book } from '@/lib/types';
import { books } from '@/lib/data';
import { BookCard } from './book-card';
import { Button } from './ui/button';
import { Loader2 } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel';

interface RecommendationsProps {
  currentBook: Book;
}

export default function Recommendations({ currentBook }: RecommendationsProps) {
  const [recommendations, setRecommendations] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchRecommendations = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // Mock user data
      const mockReadingHistory = 'The Hobbit, 1984';
      const mockSavedBooks = 'Dune';
      
      const result = await getPersonalizedRecommendations({
        readingHistory: `${mockReadingHistory}, ${currentBook.title}`,
        savedBooks: mockSavedBooks,
      });

      // The AI returns a string of book titles. We need to parse it and find the actual book objects.
      const recommendedTitles = result.recommendations
        .split('\n')
        .map(item => item.replace(/^- /, '').trim().toLowerCase());
        
      const foundBooks = books.filter(book => 
        recommendedTitles.includes(book.title.toLowerCase()) && book.id !== currentBook.id
      );

      setRecommendations(foundBooks.slice(0, 6)); // Limit to 6 recommendations
    } catch (e) {
      console.error(e);
      setError('Could not fetch recommendations at this time.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchRecommendations();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentBook.id]);

  return (
    <div className="py-12">
      <h2 className="font-headline text-3xl md:text-4xl font-bold text-center mb-10">
        You Might Also Like
      </h2>
      
      {isLoading && (
        <div className="flex justify-center items-center h-64">
          <Loader2 className="h-12 w-12 animate-spin text-primary" />
        </div>
      )}

      {error && !isLoading && (
        <div className="text-center py-10 text-red-500">
          <p>{error}</p>
          <Button onClick={fetchRecommendations} variant="outline" className="mt-4">
            Try Again
          </Button>
        </div>
      )}

      {!isLoading && !error && recommendations.length > 0 && (
         <Carousel
          opts={{
            align: "start",
            loop: true,
          }}
          className="w-full"
        >
          <CarouselContent>
            {recommendations.map((book) => (
              <CarouselItem key={book.id} className="sm:basis-1/2 md:basis-1/3 lg:basis-1/4 xl:basis-1/5">
                <div className="p-1 h-full">
                  <BookCard book={book} />
                </div>
              </CarouselItem>
            ))}
          </CarouselContent>
          <CarouselPrevious className="hidden lg:flex" />
          <CarouselNext className="hidden lg:flex" />
        </Carousel>
      )}
       {!isLoading && !error && recommendations.length === 0 && (
         <div className="text-center py-10 text-muted-foreground">
          <p>No recommendations to show right now.</p>
        </div>
      )}
    </div>
  );
}
