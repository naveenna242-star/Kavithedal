import { notFound } from 'next/navigation';
import { books, categories } from '@/lib/data';
import { BookCard } from '@/components/book-card';

export function generateStaticParams() {
  return categories.map((category) => ({
    name: encodeURIComponent(category),
  }));
}

export default function CategoryPage({ params }: { params: { name: string } }) {
  const categoryName = decodeURIComponent(params.name);
  const booksInCategory = books.filter((book) => book.category === categoryName);

  if (booksInCategory.length === 0) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="text-center mb-10">
        <h1 className="font-headline text-4xl md:text-5xl font-bold">{categoryName}</h1>
        <p className="mt-2 text-lg text-muted-foreground">
          A curated collection of {categoryName.toLowerCase()} books.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-8">
        {booksInCategory.map((book) => (
          <BookCard key={book.id} book={book} />
        ))}
      </div>
    </div>
  );
}
