
'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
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
  User as UserIcon,
  Heart,
  Bell,
  X,
  Users,
  LogOut,
  ShoppingBag,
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
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { doc } from 'firebase/firestore';
import type { User } from '@/lib/types';


const navLinks = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/books', label: 'Books', icon: Library },
  { href: '/categories', label: 'Categories', icon: LayoutGrid },
  { href: '/about', label: 'About', icon: Info },
];

const adminNavLinks = [
    { href: '/admin', label: 'Dashboard', icon: Shield },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
]

export function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { notifications, markAsRead, unreadCount } = useNotifications();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const auth = useAuth();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();
  const [isAdmin, setIsAdmin] = useState(false);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);
  
  useEffect(() => {
    if (isUserLoading || isUserDataLoading) {
      return;
    }
    if (userData) {
      setIsAdmin(userData.isAdmin);
    } else {
      setIsAdmin(false);
    }
  }, [userData, isUserLoading, isUserDataLoading]);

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

  const NavLink = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
    <Link
      href={href}
      className={cn(
        'animated-link',
        pathname === href ? 'text-primary font-semibold' : 'text-foreground/80',
        className
      )}
    >
      {children}
    </Link>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
       <div className="absolute inset-0 z-[-1] bg-particle-gradient animate-move-particles"></div>
      <div className="container flex h-20 items-center justify-between">
        <div className="flex items-center gap-4 shrink-0">
          {isClient && (
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden hover:bg-primary/20 magnetic-effect">
                  <Menu />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="bg-cream-100 bg-[url('https://images.unsplash.com/photo-1532012197267-da84d127e765?w=400')] bg-cover bg-center">
                 <div className="absolute inset-0 bg-background/20 backdrop-blur-sm" />
                 <SheetHeader>
                    <SheetTitle className="sr-only">Navigation</SheetTitle>
                 </SheetHeader>
                 <div className="relative h-full overflow-y-auto">
                    <Link href="/" className="mb-6 flex items-center space-x-2">
                    <BookOpen className="h-6 w-6 text-primary" />
                    <span className="font-bold font-headline text-lg" style={{ color: 'hsl(var(--navy-1))' }}>Kavithedal</span>
                    </Link>
                    <div className="flex flex-col space-y-3">
                    {navLinks.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className={cn(
                            'flex items-center space-x-3 rounded-md p-2 text-lg font-medium transition-colors hover:bg-muted/50',
                            pathname === link.href ? 'bg-muted/50 text-white' : 'text-white'
                            )}
                             style={{ color: pathname === link.href ? 'hsl(var(--accent))' : 'hsl(var(--navy-1))' }}
                        >
                            <link.icon className="h-5 w-5" />
                            <span>{link.label}</span>
                        </Link>
                    ))}
                    <Separator className="my-2" />

                    {isAdmin && (
                        <>
                            {adminNavLinks.map(link => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className={cn(
                                        'flex items-center space-x-3 rounded-md p-2 text-lg font-medium transition-colors hover:bg-muted/50',
                                        pathname === link.href ? 'bg-muted/50' : 'text-white'
                                    )}
                                     style={{ color: pathname === link.href ? 'hsl(var(--accent))' : 'hsl(var(--navy-1))' }}
                                    >
                                    <link.icon className="h-5 w-5" />
                                    <span>{link.label}</span>
                                </Link>
                            ))}
                            <Separator className="my-2" />
                        </>
                    )}


                    <Link
                            href="/cart"
                            className={cn(
                            'flex items-center space-x-3 rounded-md p-2 text-lg font-medium transition-colors hover:bg-muted/50',
                            pathname === '/cart' ? 'bg-muted/50' : 'text-white'
                            )}
                             style={{ color: pathname === '/cart' ? 'hsl(var(--accent))' : 'hsl(var(--navy-1))' }}
                        >
                            <ShoppingCart className="h-5 w-5" />
                            <span>Cart</span>
                        </Link>
                        <Link
                            href="/wishlist"
                            className={cn(
                            'flex items-center space-x-3 rounded-md p-2 text-lg font-medium transition-colors hover:bg-muted/50',
                            pathname === '/wishlist' ? 'bg-muted/50' : 'text-white'
                            )}
                             style={{ color: pathname === '/wishlist' ? 'hsl(var(--accent))' : 'hsl(var(--navy-1))' }}
                        >
                            <Heart className="h-5 w-5" />
                            <span>Wishlist</span>
                        </Link>
                    </div>
                </div>
              </SheetContent>
            </Sheet>
          )}
          <Link href="/" className="flex items-center space-x-2">
            <BookOpen className="h-8 w-8 text-primary" />
            <span className="font-bold font-headline text-2xl hidden sm:inline-block">
              Kavithedal
            </span>
          </Link>
        </div>

        <nav className="hidden items-center justify-center flex-1 space-x-8 text-base font-medium md:flex">
            {navLinks.map((link) => (
                <NavLink key={link.href} href={link.href}>
                    {link.label}
                </NavLink>
            ))}
        </nav>

        <div className="flex items-center justify-end gap-4 shrink-0">
          <Popover open={isSearchOpen} onOpenChange={setIsSearchOpen}>
            <PopoverTrigger asChild>
               <Button variant="ghost" size="icon" className="magnetic-effect hover:bg-primary/20">
                  <Search className="h-5 w-5" />
                  <span className="sr-only">Search</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 bg-cream-100" align="end">
              <form onSubmit={handleSearchSubmit} className="flex gap-2">
                 <Input
                  type="search"
                  placeholder="Search by title or author..."
                  className="flex-1"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
                <Button type="submit" size="icon" variant="secondary">
                   <Search className="h-5 w-5" />
                </Button>
              </form>
            </PopoverContent>
          </Popover>

          <Button asChild variant="ghost" size="icon" className="relative magnetic-effect hover:bg-primary/20">
            <Link href="/wishlist">
              <Heart className="h-5 w-5" />
              {isClient && wishlistCount > 0 && (
                <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 justify-center rounded-full p-0 text-xs">{wishlistCount}</Badge>
              )}
              <span className="sr-only">Wishlist</span>
            </Link>
          </Button>
          
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="relative magnetic-effect hover:bg-primary/20">
                <Bell className="h-5 w-5" />
                {isClient && unreadCount > 0 && (
                  <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 justify-center rounded-full p-0 text-xs">{unreadCount}</Badge>
                )}
                <span className="sr-only">Notifications</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0 bg-cream-100">
              <div className="p-4">
                <h4 className="font-medium text-sm">Notifications</h4>
              </div>
              <ScrollArea className="h-96">
                {notifications.length === 0 ? (
                  <p className="p-4 text-sm text-center text-muted-foreground">No new notifications</p>
                ) : (
                  <div className="divide-y divide-border">
                    {notifications.map(notif => (
                      <div key={notif.id} className={cn("p-4 flex items-start gap-4", !notif.read && "bg-accent/10")}>
                        <div className="flex-1">
                          <p className="text-sm mb-1">{notif.message}</p>
                          <p className="text-xs text-muted-foreground">{formatDistanceToNow(notif.date, { addSuffix: true })}</p>
                        </div>
                        {!notif.read && (
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => markAsRead(notif.id)}>
                            <X className="h-4 w-4"/>
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
              <Separator />
               <div className="p-2 text-center">
                 <Button variant="link" size="sm" className="text-xs" disabled={notifications.length === 0}>
                    Mark all as read
                 </Button>
               </div>
            </PopoverContent>
          </Popover>


          <Button asChild variant="ghost" size="icon" className="relative magnetic-effect hover:bg-primary/20">
            <Link href="/cart">
              <ShoppingCart className="h-5 w-5" />
              {isClient && cartCount > 0 && (
                <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 justify-center rounded-full p-0 text-xs">{cartCount}</Badge>
              )}
              <span className="sr-only">Cart</span>
            </Link>
          </Button>
          
           <Separator orientation="vertical" className="h-6 mx-2 hidden sm:block" />

            {isClient && (!isUserLoading && !isUserDataLoading) && (
              user ? (
                <Popover>
                  <PopoverTrigger asChild>
                     <Button variant="ghost" className="relative h-10 w-10 rounded-full magnetic-effect p-0 hover:bg-primary/20">
                        <Avatar>
                            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || user.email || 'User'} />
                            <AvatarFallback>{user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}</AvatarFallback>
                        </Avatar>
                     </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-56 bg-cream-100">
                     <div className="p-2">
                        <p className="text-sm font-medium truncate">{user.displayName}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                     </div>
                     <Separator />
                      {isAdmin && (
                        <>
                            {adminNavLinks.map(link => (
                               <Button key={link.href} variant="ghost" className="w-full justify-start mt-1" asChild>
                                   <Link href={link.href}>
                                     <link.icon className="mr-2 h-4 w-4" />
                                     {link.label}
                                   </Link>
                               </Button>
                            ))}
                           <Separator />
                        </>
                      )}
                     <Button variant="ghost" className="w-full justify-start mt-1" asChild>
                       <Link href="/profile">
                         <UserIcon className="mr-2 h-4 w-4" />
                         Profile
                       </Link>
                     </Button>
                     <Button variant="ghost" className="w-full justify-start text-red-500 hover:text-red-600" onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4"/>
                        Logout
                     </Button>
                  </PopoverContent>
                </Popover>
              ) : (
                <Button asChild variant="ghost" size="icon" className="magnetic-effect hover:bg-primary/20">
                  <Link href="/login">
                    <UserIcon className="h-5 w-5" />
                    <span className="sr-only">User Profile</span>
                  </Link>
                </Button>
              )
            )}
        </div>
      </div>
    </header>
  );
}
