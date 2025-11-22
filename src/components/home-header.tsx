
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Menu,
  Search,
  ShoppingCart,
  User as UserIcon,
  Heart,
  Bell,
  X,
} from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { Input } from './ui/input';
import { useCart } from '@/context/cart-context';
import { Badge } from './ui/badge';
import { Popover, PopoverContent, PopoverTrigger } from './ui/popover';
import { useNotifications } from '@/context/notification-context';
import { ScrollArea } from './ui/scroll-area';
import { Separator } from './ui/separator';
import { useEffect, useState } from 'react';
import { useWishlist } from '@/context/wishlist-context';
import { useAuth, useUser } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';


const navLinks = [
  { href: '/', label: 'HOME' },
  { href: '/about', label: 'INFO' },
  { href: '/about', label: 'ABOUT' },
  { href: '/about', label: 'CONTACT' },
  { href: '/about', label: 'FAQ' },
];

export function HomeHeader() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { notifications, markAsRead, unreadCount } = useNotifications();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const auth = useAuth();
  const { user, isUserLoading } = useUser();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/books?search=${encodeURIComponent(searchQuery.trim())}`);
      setIsSearchOpen(false); // Close search popover on submit
    }
  };

  const handleLogout = () => {
    auth.signOut();
    router.push('/');
  };

  const NavLink = ({ href, children }: { href: string; children: React.ReactNode }) => (
    <Link
      href={href}
      className={cn(
        'relative text-sm font-medium transition-colors hover:text-primary',
        pathname === href ? 'text-primary' : 'text-foreground/80'
      )}
    >
      {children}
    </Link>
  );

  return (
    <header className="w-full bg-transparent">
      <div className="container flex h-20 items-center justify-between">
        <nav className="hidden items-center justify-center flex-1 space-x-8 text-base font-medium md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.label} href={link.href}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center justify-end gap-2 shrink-0">
          <Button asChild className="rounded-full bg-orange-500 hover:bg-orange-600 text-white">
            <Link href="/login">SIGN IN</Link>
          </Button>

          {isClient && (
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="bg-background">
                 <SheetHeader>
                    <SheetTitle className="sr-only">Navigation</SheetTitle>
                 </SheetHeader>
                 <div className="relative h-full overflow-y-auto">
                    <div className="flex flex-col space-y-3">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={cn(
                            'flex items-center space-x-3 rounded-md p-2 text-lg font-medium transition-colors hover:bg-accent',
                            pathname === link.href ? 'bg-accent text-primary' : 'text-foreground'
                            )}
                        >
                            <span>{link.label}</span>
                        </Link>
                    ))}
                    </div>
                </div>
              </SheetContent>
            </Sheet>
          )}
        </div>
      </div>
    </header>
  );
}
