'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen,
  Menu,
  Shield,
  Info,
  Home,
  Library,
  LayoutGrid,
  Search,
  ShoppingCart,
  Phone,
  Mail,
  User,
  Heart,
  Bell,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { Input } from './ui/input';
import { useCart } from '@/context/cart-context';
import { Badge } from './ui/badge';

const navLinks = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/books', label: 'Books', icon: Library },
  { href: '/categories', label: 'Categories', icon: LayoutGrid },
  { href: '/about', label: 'About', icon: Info },
  { href: '/cart', label: 'Cart', icon: ShoppingCart },
  { href: '/admin', label: 'Admin', icon: Shield, adminOnly: true },
];

export function Header() {
  const pathname = usePathname();
  const { cartCount } = useCart();

  const NavLink = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
    <Link
      href={href}
      className={cn(
        'transition-colors hover:text-accent',
        pathname === href ? 'text-accent font-semibold' : 'text-foreground/80',
        className
      )}
    >
      {children}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      {/* Top utility bar */}
      <div className="bg-primary text-primary-foreground">
        <div className="container mx-auto flex h-10 items-center justify-between px-4 text-sm">
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4" />
              <span>+123 456 7890</span>
            </div>
            <div className="hidden items-center gap-2 md:flex">
              <Mail className="h-4 w-4" />
              <span>support@kavithedal.com</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <Link href="#" className="transition-colors hover:text-accent-foreground/80">My Wishlist</Link>
            <Heart className="h-4 w-4" />
            <Link href="#" className="transition-colors hover:text-accent-foreground/80 relative">
              <Bell className="h-4 w-4" />
              <span className="sr-only">Notifications</span>
            </Link>
            <Link href="/login" className="transition-colors hover:text-accent-foreground/80">Login</Link>
            <User className="h-4 w-4" />
          </div>
        </div>
      </div>
      
      {/* Main header */}
      <div className="container flex h-20 items-center">
        <Link href="/" className="mr-6 flex items-center space-x-2">
          <BookOpen className="h-8 w-8 text-accent" />
          <span className="font-bold font-headline text-2xl hidden sm:inline-block">
            Kavithedal
          </span>
        </Link>
        
        <nav className="hidden items-center space-x-8 text-base font-medium flex-1 justify-center md:flex">
          {navLinks.map((link) => (
             !link.adminOnly && (
                <NavLink key={link.href} href={link.href}>
                  {link.label}
                </NavLink>
              )
          ))}
        </nav>

        <div className="flex flex-1 items-center justify-end space-x-4 md:flex-initial">
          <div className="relative hidden w-full max-w-sm items-center md:flex">
            <Input
              type="search"
              placeholder="Search..."
              className="pl-10"
            />
            <span className="absolute inset-y-0 left-0 flex items-center py-2 pl-3">
              <Search className="h-5 w-5 text-muted-foreground" />
            </span>
          </div>

          <Button asChild variant="ghost" size="icon" className="relative">
            <Link href="/cart">
              <ShoppingCart className="h-6 w-6" />
              {cartCount > 0 && (
                <Badge variant="destructive" className="absolute -top-2 -right-2 h-6 w-6 justify-center rounded-full p-0">{cartCount}</Badge>
              )}
              <span className="sr-only">Cart</span>
            </Link>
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
                {navLinks.map((link) => (
                   !link.adminOnly && (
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
                  )
                ))}
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
