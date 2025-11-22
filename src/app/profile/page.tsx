
'use client';

import { useUser, useAuth, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import type { User } from '@/lib/types';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, Suspense } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { updateProfile } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { LogOut, User as UserIcon, Heart, ShoppingBag } from 'lucide-react';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useWishlist } from '@/context/wishlist-context';
import { BookCard } from '@/components/book-card';
import { OrderHistory } from '@/components/order-history';
import { LoadingSpinner } from '@/components/loading-spinner';
import { cn } from '@/lib/utils';

function ProfileForm() {
  const { user } = useUser();
  const firestore = useFirestore();
  const { toast } = useToast();

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);

  const [displayName, setDisplayName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  // For simplicity, we'll keep address as a single field here. 
  // The checkout form has the detailed address structure.
  const [address, setAddress] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName || '');
    }
    if (userData) {
      setPhoneNumber(userData.phoneNumber || '');
      if (userData.address) {
        // Construct a simple string from the address object for display
        const addr = userData.address;
        setAddress(`${addr.flat}, ${addr.area}, ${addr.city}, ${addr.state} - ${addr.pincode}`);
      }
    }
  }, [user, userData]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !userDocRef) return;

    setIsSaving(true);
    try {
      if (displayName !== user.displayName) {
        await updateProfile(user, { displayName });
      }

      // Note: This simplified form doesn't update the structured address.
      // That is handled on the checkout page for better user experience.
      await setDoc(userDocRef, {
        name: displayName,
        phoneNumber,
      }, { merge: true });

      toast({
        title: 'Profile Updated',
        description: 'Your profile has been successfully updated.',
      });
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Update Failed',
        description: error.message || 'Could not update your profile.',
      });
    } finally {
      setIsSaving(false);
    }
  };

  if (isUserDataLoading) {
      return <div className="text-center p-4">Loading profile...</div>;
  }
  
  if (!user) return null;

  return (
     <form onSubmit={handleProfileUpdate} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="displayName">Display Name</Label>
        <Input
          id="displayName"
          value={displayName}
          onChange={(e) => setDisplayName(e.target.value)}
          disabled={isSaving}
        />
      </div>
        <div className="space-y-2">
        <Label htmlFor="phoneNumber">Phone Number</Label>
        <Input
          id="phoneNumber"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
          placeholder="e.g., +1 555-555-5555"
          disabled={isSaving}
        />
      </div>
        <div className="space-y-2">
        <Label htmlFor="address">Address</Label>
        <Textarea
          id="address"
          value={address}
          readOnly
          placeholder="Your saved address will be shown here. Update it during checkout."
          className='bg-muted'
          rows={4}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" value={user.email || ''} disabled />
      </div>
      <Button type="submit" className="w-full" disabled={isSaving}>
        {isSaving ? 'Saving...' : 'Save Changes'}
      </Button>
    </form>
  );
}

function ProfilePageContent() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const auth = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { wishlistItems } = useWishlist();

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);

  const defaultTab = searchParams.get('tab') || 'profile';

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  const handleLogout = async () => {
    await auth.signOut();
    router.push('/');
  };

  if (isUserLoading || isUserDataLoading || !user) {
    return <LoadingSpinner />;
  }
  
  const isAdmin = userData?.isAdmin || false;

  return (
    <div className="container mx-auto px-4 py-12 md:py-20 max-w-4xl">
      <div className="flex flex-col md:flex-row items-center md:items-start gap-8 mb-12">
        <Avatar className="w-24 h-24 md:w-32 md:h-32 border-4 border-primary">
          <AvatarImage src={user.photoURL || undefined} alt={user.displayName || 'User'} />
          <AvatarFallback className="text-4xl">{user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}</AvatarFallback>
        </Avatar>
        <div className="text-center md:text-left flex-grow">
          <h1 className="font-headline text-4xl md:text-5xl font-bold">{user.displayName || 'User Profile'}</h1>
          <p className="text-lg text-muted-foreground mt-1">{user.email}</p>
           <Button variant="destructive" className="mt-4" onClick={handleLogout}>
             <LogOut className="mr-2 h-4 w-4" />
            Logout
          </Button>
        </div>
      </div>

      <Tabs defaultValue={defaultTab}>
        <TabsList className={cn("grid w-full", isAdmin ? "grid-cols-2" : "grid-cols-3")}>
          <TabsTrigger value="profile"><UserIcon className="mr-2 h-4 w-4" />Profile</TabsTrigger>
          {!isAdmin && <TabsTrigger value="orders"><ShoppingBag className="mr-2 h-4 w-4" />My Orders</TabsTrigger>}
          <TabsTrigger value="wishlist"><Heart className="mr-2 h-4 w-4" />Wishlist</TabsTrigger>
        </TabsList>
        <TabsContent value="profile">
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Update your personal details here.</CardDescription>
            </CardHeader>
            <CardContent>
              <ProfileForm />
            </CardContent>
          </Card>
        </TabsContent>
        {!isAdmin && (
            <TabsContent value="orders">
                <Card>
                    <CardHeader>
                        <CardTitle>My Orders</CardTitle>
                        <CardDescription>Here is a list of your past orders.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <OrderHistory />
                    </CardContent>
                </Card>
            </TabsContent>
        )}
        <TabsContent value="wishlist">
           <Card>
            <CardHeader>
              <CardTitle>My Wishlist</CardTitle>
              <CardDescription>Your collection of future reads.</CardDescription>
            </CardHeader>
            <CardContent>
               {wishlistItems.length === 0 ? (
                <div className="text-center py-10">
                    <p className="text-muted-foreground">Your wishlist is empty.</p>
                </div>
               ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {wishlistItems.map((book) => (
                    <BookCard key={book.id} book={book} />
                    ))}
                </div>
               )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <ProfilePageContent />
    </Suspense>
  )
}
