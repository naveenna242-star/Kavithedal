'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  LogIn,
  Menu,
  User,
  UserPlus,
  Shield,
  Info,
  Home,
  Library,
  LayoutGrid,
  Search,
  ShoppingCart,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { Input } from './ui/input';

const navLinks = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/books', label: 'Books', icon: Library },
  { href: '/categories', label: 'Categories', icon: LayoutGrid },
  { href: '/about', label: 'About', icon: Info },
  { href: '/admin', label: 'Admin', icon: Shield, adminOnly: true },
];

const authLinks = [
  { href: '/login', label: 'Login', icon: LogIn },
  { href: '/signup', label: 'Sign Up', icon: UserPlus },
];

export function Header() {
  const pathname = usePathname();

  const NavLink = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
    <Link
      href={href}
      className={cn(
        'transition-colors hover:text-accent',
        pathname === href ? 'text-primary font-semibold' : 'text-foreground/60',
        className
      )}
    >
      {children}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <BookOpen className="h-6 w-6 text-accent" />
          <span className="font-bold font-headline text-lg hidden sm:inline-block">
            Kavithedal
          </span>
        </Link>
        
        <nav className="hidden items-center space-x-6 text-sm font-medium flex-1 justify-center md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.href} href={link.href}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center justify-end space-x-2">
          <Button variant="ghost" size="icon">
            <Search className="h-5 w-5" />
            <span className="sr-only">Search</span>
          </Button>
          <Button variant="ghost" size="icon">
            <ShoppingCart className="h-5 w-5" />
            <span className="sr-only">Cart</span>
          </Button>
           <Button variant="ghost" size="icon">
            <User className="h-5 w-5" />
            <span className="sr-only">Profile</span>
          </Button>

          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden hover:bg-muted">
                <Menu />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left">
              <Link href="/" className="mb-6 flex items-center space-x-2">
                <BookOpen className="h-6 w-6 text-accent" />
                <span className="font-bold font-headline text-lg">Kavithedal</span>
              </Link>
              <div className="flex flex-col space-y-3">
                {[...navLinks, ...authLinks].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      'flex items-center space-x-3 rounded-md p-2 text-lg font-medium transition-colors hover:bg-muted',
                      pathname === link.href ? 'bg-muted' : 'text-foreground/70'
                    )}
                  >
                    <link.icon className="h-5 w-5" />
                    <span>{link.label}</span>
                  </Link>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
