import Image from 'next/image';
import { notFound } from 'next/navigation';
import { books } from '@/lib/data';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Heart, ShoppingCart } from 'lucide-react';
import Recommendations from '@/components/recommendations';

export function generateStaticParams() {
  return books.map((book) => ({
    id: book.id.toString(),
  }));
}

export default function BookDetailPage({ params }: { params: { id: string } }) {
  const book = books.find((b) => b.id.toString() === params.id);

  if (!book) {
    notFound();
  }

  const image = PlaceHolderImages.find((img) => img.id === book.coverImageId);

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="grid md:grid-cols-3 gap-8 md:gap-12">
        <div className="md:col-span-1">
          <div className="sticky top-24">
            <div className="relative aspect-[2/3] w-full max-w-sm mx-auto shadow-lg rounded-lg overflow-hidden">
              {image && (
                <Image
                  src={image.imageUrl}
                  alt={`Cover of ${book.title}`}
                  fill
                  className="object-cover"
                  sizes="(max-width: 768px) 90vw, 33vw"
                  priority
                  data-ai-hint={image.imageHint}
                />
              )}
            </div>
          </div>
        </div>

        <div className="md:col-span-2">
          <Badge variant="secondary" className="mb-2">{book.category}</Badge>
          <h1 className="font-headline text-4xl md:text-5xl font-bold mb-2">{book.title}</h1>
          <p className="text-xl text-muted-foreground mb-4">by {book.author}</p>
          <p className="text-3xl font-bold text-primary mb-6">${book.price.toFixed(2)}</p>
          
          <div className="flex items-center gap-4 mb-8">
            <Button size="lg" className="flex-grow md:flex-grow-0">
              <ShoppingCart className="mr-2 h-5 w-5" />
              Add to Cart
            </Button>
            <Button size="lg" variant="outline">
              <Heart className="mr-2 h-5 w-5" />
              Save to List
            </Button>
          </div>

          <Separator />

          <div className="prose prose-lg max-w-none mt-6 text-foreground/80">
            <h2 className="font-headline text-2xl font-semibold mb-2">Description</h2>
            <p>{book.description}</p>
          </div>
        </div>
      </div>
      
      <div className="mt-16 md:mt-24">
        <Separator />
        <Recommendations currentBook={book} />
      </div>
    </div>
  );
}
