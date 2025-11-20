import Link from 'next/link';
import { categories } from '@/lib/data';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, BookText, Drama, Globe, Heart, Rocket, Skull, Compass, Landmark } from 'lucide-react';
import { cn } from '@/lib/utils';

const categoryIcons: { [key: string]: React.ElementType } = {
  'Classic Literature': Landmark,
  'Dystopian Fiction': Globe,
  'Coming-of-Age': Drama,
  'Romance': Heart,
  'Adventure': Compass,
  'Fantasy': Rocket,
  'Gothic Fiction': Skull,
  'Science Fiction': Rocket,
};

export default function CategoriesPage() {
  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="font-headline text-4xl md:text-5xl font-bold">Book Categories</h1>
        <p className="mt-2 text-lg text-muted-foreground">Explore worlds, one genre at a time.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {categories.map((category) => {
          const Icon = categoryIcons[category] || BookText;
          return (
            <Link href={`/categories/${encodeURIComponent(category)}`} key={category}>
              <Card className="group h-full transition-all duration-300 ease-in-out hover:shadow-xl hover:border-primary hover:-translate-y-1">
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <div className="flex items-center space-x-4">
                    <div className="p-3 rounded-full bg-primary/10 text-primary">
                      <Icon className="h-6 w-6" />
                    </div>
                    <CardTitle className="font-body text-lg font-bold">{category}</CardTitle>
                  </div>
                  <ArrowRight className="h-5 w-5 text-muted-foreground group-hover:text-primary transition-colors" />
                </CardHeader>
              </Card>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
