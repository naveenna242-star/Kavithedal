'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, LogIn, Menu, User, UserPlus, Shield, Info, Home, Library, LayoutGrid } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';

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

  const NavLink = ({ href, children, className }: { href: string, children: React.ReactNode, className?: string }) => (
    <Link
      href={href}
      className={cn(
        "transition-colors hover:text-primary",
        pathname === href ? "text-primary font-semibold" : "text-foreground/60",
        className
      )}
    >
      {children}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b animated-gradient text-primary-foreground">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <BookOpen className="h-6 w-6" />
          <span className="font-bold font-headline text-lg hidden sm:inline-block">
            Kavithedal
          </span>
        </Link>
        <nav className="hidden items-center space-x-6 text-sm font-medium md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.href} href={link.href} className="text-primary-foreground/80 hover:text-primary-foreground font-semibold">
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <nav className="hidden items-center space-x-4 md:flex">
            {authLinks.map((link) => (
              <Button key={link.href} variant="ghost" asChild className="text-primary-foreground/80 hover:text-primary-foreground hover:bg-white/20">
                <Link href={link.href}>
                  <link.icon className="mr-2 h-4 w-4" />
                  {link.label}
                </Link>
              </Button>
            ))}
          </nav>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden hover:bg-white/20">
                <Menu />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="animated-gradient text-primary-foreground">
              <Link href="/" className="mb-6 flex items-center space-x-2">
                <BookOpen className="h-6 w-6" />
                <span className="font-bold font-headline text-lg">Kavithedal</span>
              </Link>
              <div className="flex flex-col space-y-3">
                {[...navLinks, ...authLinks].map((link) => (
                  <NavLink key={link.href} href={link.href} className="flex items-center space-x-2 text-lg text-primary-foreground/80 hover:text-primary-foreground">
                    <link.icon className="h-5 w-5" />
                    <span>{link.label}</span>
                  </NavLink>
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
