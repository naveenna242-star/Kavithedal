import Link from 'next/link';
import { BookOpen, Twitter, Facebook, Instagram } from 'lucide-react';

export function Footer() {
  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center mb-6 md:mb-0">
            <BookOpen className="h-8 w-8 text-primary mr-3" />
            <span className="font-bold font-headline text-xl">Literary Emporium</span>
          </div>
          <nav className="flex flex-wrap justify-center gap-x-6 gap-y-2 mb-6 md:mb-0">
            <Link href="/" className="hover:text-primary transition-colors">Home</Link>
            <Link href="/books" className="hover:text-primary transition-colors">Books</Link>
            <Link href="/categories" className="hover:text-primary transition-colors">Categories</Link>
            <Link href="/about" className="hover:text-primary transition-colors">About</Link>
          </nav>
          <div className="flex space-x-4">
            <Link href="#" className="text-secondary-foreground/70 hover:text-primary transition-colors">
              <Twitter className="h-6 w-6" />
              <span className="sr-only">Twitter</span>
            </Link>
            <Link href="#" className="text-secondary-foreground/70 hover:text-primary transition-colors">
              <Facebook className="h-6 w-6" />
              <span className="sr-only">Facebook</span>
            </Link>
            <Link href="#" className="text-secondary-foreground/70 hover:text-primary transition-colors">
              <Instagram className="h-6 w-6" />
              <span className="sr-only">Instagram</span>
            </Link>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Literary Emporium. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

    