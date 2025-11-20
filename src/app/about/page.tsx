import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function AboutPage() {
  const aboutImage = PlaceHolderImages.find(p => p.id === 'hero');

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-bold">About Literary Emporium</h1>
        <p className="mt-2 text-lg text-muted-foreground">Fueling imaginations since 2024.</p>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="relative w-full aspect-video rounded-lg overflow-hidden shadow-lg mb-8">
          {aboutImage && (
            <Image
              src={aboutImage.imageUrl}
              alt={aboutImage.description}
              fill
              className="object-cover"
              data-ai-hint={aboutImage.imageHint}
            />
          )}
        </div>
        
        <div className="prose prose-lg max-w-none text-foreground/80 space-y-6">
          <p>
            Welcome to Literary Emporium, your curated corner for the world's most captivating books.
            Founded on the belief that a good book is a gateway to a thousand different lives, we are
            passionate about connecting readers with stories that inspire, challenge, and entertain.
          </p>
          <p>
            Our journey began with a simple idea: to create a space where book lovers of all kinds
            could discover both timeless classics and contemporary masterpieces. We meticulously select
            each title in our collection, ensuring a high-quality selection that spans every genre, from
            sweeping fantasies to profound classic literature.
          </p>
          <blockquote className="border-l-4 border-primary pl-4 italic text-foreground">
            "A reader lives a thousand lives before he dies... The man who never reads lives only one." - George R.R. Martin
          </blockquote>
          <p>
            At Literary Emporium, we are more than just a bookstore; we are a community. We believe in the
            power of stories to bring people together and foster a love of reading that lasts a lifetime.
            Thank you for being a part of our story. We can't wait to help you find yours.
          </p>
        </div>
      </div>
    </div>
  );
}

    