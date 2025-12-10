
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
  GalleryHorizontal,
  PenSquare,
  FileCheck,
  Settings,
  Twitter,
  Facebook,
  Instagram,
  Megaphone,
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
import { useAuth, useUser, useFirestore, useDoc, useMemoFirebase, useCollection } from '@/firebase';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { collection, doc, query, where } from 'firebase/firestore';
import type { User, AuthorSubmission, SocialLinks } from '@/lib/types';
import Image from 'next/image';

const navLinks = [
  { href: '/', label: 'Home', icon: Home },
  { href: '/books', label: 'Books', icon: Library },
  { href: '/categories', label: 'Categories', icon: LayoutGrid },
  { href: '/about', label: 'About', icon: Info },
];

const adminNavLinks = [
    { href: '/admin', label: 'Dashboard', icon: Shield },
    { href: '/admin/orders', label: 'Orders', icon: ShoppingBag },
    { href: '/admin/users', label: 'Users', icon: Users },
    { href: '/admin/banners', label: 'Banners', icon: Megaphone },
    { href: '/admin/slideshow', label: 'Slideshow', icon: GalleryHorizontal },
    { href: '/admin/authors', label: 'Authors', icon: PenSquare },
    { href: '/admin/submissions', label: 'Submissions', icon: FileCheck },
    { href: '/admin/categories', label: 'Categories', icon: LayoutGrid },
    { href: '/admin/about-authors', label: 'About Authors', icon: Users },
    { href: '/admin/settings', label: 'Settings', icon: Settings },
]

export function Header() {
  const currentPath = usePathname();
  const [pathname, setPathname] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);
  const logoUrl = "https://i.imgur.com/gOFq3Iu.png";
  const logoDescription = "Kavithedal Logo";

  useEffect(() => {
    setPathname(currentPath);
  }, [currentPath]);


  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const isHomePage = pathname === '/';
  
  const headerClasses = cn(
    "sticky top-0 z-40 w-full transition-colors duration-300", // z-40 to be under banner
    isHomePage
      ? isScrolled
        ? "bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b"
        : "bg-background/90"
      : "bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b"
  );
  
  const navTextClasses = cn(
    'text-black'
  );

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

  const socialLinksRef = useMemoFirebase(() => doc(firestore, 'siteContent', 'socialLinks'), [firestore]);
  const { data: socialLinks } = useDoc<SocialLinks>(socialLinksRef);
  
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
  
  const submissionsQuery = useMemoFirebase(() => {
    if (!firestore || !isAdmin) return null;
    return query(collection(firestore, 'authorSubmissions'), where('status', '==', 'pending'));
  }, [firestore, isAdmin]);

  const { data: pendingSubmissions } = useCollection<AuthorSubmission>(submissionsQuery);
  const pendingSubmissionsCount = pendingSubmissions?.length || 0;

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
        'group relative text-lg font-medium transition-colors hover:text-primary',
        pathname === href ? 'text-primary' : `${navTextClasses}/80`
      )}
    >
      {children}
       <span className={cn(
        "absolute -bottom-1 left-0 w-full h-0.5 bg-primary transform transition-transform duration-300 ease-out",
        pathname === href ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
      )}></span>
    </Link>
  );

  return (
    <header className={headerClasses}>
      <div className="container flex h-20 items-center justify-between">
        {/* Left Section: Logo, Mobile Menu, and Desktop Nav */}
        <div className="flex items-center gap-4">
          {isClient && (
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className={cn("md:hidden", navTextClasses)}>
                  <Menu />
                  <span className="sr-only">Toggle Menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="bg-background">
                <SheetHeader>
                    <SheetTitle className="sr-only">Navigation</SheetTitle>
                </SheetHeader>
                <div className="relative h-full overflow-y-auto">
                    <Link href="/" className="mb-6 flex items-center">
                        <div
                          style={{
                              backgroundImage: `url(${logoUrl})`,
                              backgroundSize: 'contain',
                              backgroundRepeat: 'no-repeat',
                              backgroundPosition: 'center left',
                              width: '150px',
                              height: '40px',
                          }}
                          aria-label={logoDescription}
                        />
                    </Link>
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
                                        'relative flex items-center space-x-3 rounded-md p-2 text-lg font-medium transition-colors hover:bg-accent',
                                        pathname === link.href ? 'bg-accent text-primary' : 'text-foreground'
                                    )}
                                    >
                                    <link.icon className="h-5 w-5" />
                                    <span>{link.label}</span>
                                     {link.href === '/admin/submissions' && pendingSubmissionsCount > 0 && (
                                        <Badge variant="destructive" className="ml-auto">{pendingSubmissionsCount}</Badge>
                                    )}
                                </Link>
                            ))}
                            <Separator className="my-2" />
                        </>
                    )}


                    <Link
                            href="/cart"
                            className={cn(
                            'flex items-center space-x-3 rounded-md p-2 text-lg font-medium transition-colors hover:bg-accent',
                            pathname === '/cart' ? 'bg-accent text-primary' : 'text-foreground'
                            )}
                        >
                            <ShoppingCart className="h-5 w-5" />
                            <span>Cart</span>
                        </Link>
                        <Link
                            href="/wishlist"
                            className={cn(
                            'flex items-center space-x-3 rounded-md p-2 text-lg font-medium transition-colors hover:bg-accent',
                            pathname === '/wishlist' ? 'bg-accent text-primary' : 'text-foreground'
                            )}
                        >
                            <Heart className="h-5 w-5" />
                            <span>Wishlist</span>
                        </Link>
                    </div>
                </div>
              </SheetContent>
            </Sheet>
          )}
          <Link href="/" className={cn("flex items-center h-full py-2", navTextClasses)}>
             <div
                style={{
                    backgroundImage: `url(${logoUrl})`,
                    backgroundSize: 'contain',
                    backgroundRepeat: 'no-repeat',
                    backgroundPosition: 'center',
                    width: '150px',
                    height: '40px',
                }}
                aria-label={logoDescription}
              />
          </Link>
           {/* Center Section: Desktop Navigation */}
            <nav className="hidden items-center space-x-8 text-base font-medium md:flex ml-6">
                {navLinks.map((link) => (
                <NavLink key={link.href} href={link.href}>
                    {link.label}
                </NavLink>
                ))}
            </nav>
        </div>


        {/* Right Section: Action Icons */}
        <div className={cn("flex items-center justify-end gap-2", navTextClasses)}>
          <Popover open={isSearchOpen} onOpenChange={setIsSearchOpen}>
            <PopoverTrigger asChild>
               <Button variant="ghost" size="icon" className={cn("hover:bg-primary/10", navTextClasses)}>
                  <Search className="h-5 w-5" />
                  <span className="sr-only">Search</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="end">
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

          <Button asChild variant="ghost" size="icon" className={cn("relative hover:bg-primary/10", navTextClasses)}>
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
              <Button variant="ghost" size="icon" className={cn("relative hover:bg-primary/10", navTextClasses)}>
                <Bell className="h-5 w-5" />
                {isClient && unreadCount > 0 && (
                  <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 justify-center rounded-full p-0 text-xs">{unreadCount}</Badge>
                )}
                <span className="sr-only">Notifications</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 p-0">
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


          <Button asChild variant="ghost" size="icon" className={cn("relative hover:bg-primary/10", navTextClasses)}>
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
                     <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0">
                        <Avatar>
                            <AvatarImage src={user.photoURL || undefined} alt={user.displayName || user.email || 'User'} />
                            <AvatarFallback>{user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}</AvatarFallback>
                        </Avatar>
                     </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-56">
                     <div className="p-2">
                        <p className="text-sm font-medium truncate">{user.displayName}</p>
                        <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                     </div>
                     <Separator />
                      {isAdmin && (
                        <>
                            {adminNavLinks.map(link => (
                               <Button key={link.href} variant="ghost" className="w-full justify-start mt-1 relative" asChild>
                                   <Link href={link.href}>
                                     <link.icon className="mr-2 h-4 w-4" />
                                     {link.label}
                                     {link.href === '/admin/submissions' && pendingSubmissionsCount > 0 && (
                                        <Badge variant="destructive" className="absolute right-2">{pendingSubmissionsCount}</Badge>
                                    )}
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
                <Button asChild variant="ghost" size="icon" className={cn("hover:bg-primary/10", navTextClasses)}>
                  <Link href="/login">
                    <UserIcon className="h-5 w-5" />
                    <span className="sr-only">User Profile</span>
                  </Link>
                </Button>
              )
            )}

            <div className="hidden sm:flex items-center gap-1">
                {socialLinks?.twitterUrl && (
                    <Button asChild variant="ghost" size="icon" className={cn("hover:bg-primary/10", navTextClasses)}>
                        <Link href={socialLinks.twitterUrl} target="_blank" rel="noopener noreferrer">
                            <Twitter className="h-5 w-5" />
                            <span className="sr-only">Twitter</span>
                        </Link>
                    </Button>
                )}
                {socialLinks?.facebookUrl && (
                    <Button asChild variant="ghost" size="icon" className={cn("hover:bg-primary/10", navTextClasses)}>
                        <Link href={socialLinks.facebookUrl} target="_blank" rel="noopener noreferrer">
                            <Facebook className="h-5 w-5" />
                            <span className="sr-only">Facebook</span>
                        </Link>
                    </Button>
                )}
                {socialLinks?.instagramUrl && (
                    <Button asChild variant="ghost" size="icon" className={cn("hover:bg-primary/10", navTextClasses)}>
                        <Link href={socialLinks.instagramUrl} target="_blank" rel="noopener noreferrer">
                            <Instagram className="h-5 w-5" />
                            <span className="sr-only">Instagram</span>
                        </Link>
                    </Button>
                )}
            </div>
        </div>
      </div>
    </header>
  );
}
