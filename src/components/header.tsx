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
        pathname === href ? "text-primary font-semibold" : "text-black",
        className
      )}
    >
      {children}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 w-full">
      <div className="container flex h-16 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <BookOpen className="h-6 w-6 text-primary" />
          <span className="font-bold font-headline text-lg hidden sm:inline-block text-black">
            Kavithedal
          </span>
        </Link>
        <nav className="hidden items-center space-x-6 text-sm font-medium md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.href} href={link.href}>
              {link.label}
            </NavLink>
          ))}
        </nav>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <nav className="hidden items-center space-x-4 md:flex">
            {authLinks.map((link) => (
              <Button key={link.href} variant="ghost" asChild>
                <Link href={link.href}>
                  <link.icon className="mr-2 h-4 w-4" />
                  {link.label}
                </Link>
              </Button>
            ))}
          </nav>
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden text-black hover:bg-black/10">
                <Menu />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="bg-secondary text-secondary-foreground">
              <Link href="/" className="mb-6 flex items-center space-x-2">
                <BookOpen className="h-6 w-6 text-primary" />
                <span className="font-bold font-headline text-lg">Kavithedal</span>
              </Link>
              <div className="flex flex-col space-y-3">
                {[...navLinks, ...authLinks].map((link) => (
                   <Link
                   key={link.href}
                   href={link.href}
                   className={cn(
                     'flex items-center space-x-2 text-lg transition-colors hover:text-primary',
                     pathname === link.href ? 'text-primary font-semibold' : 'text-secondary-foreground/80'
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
