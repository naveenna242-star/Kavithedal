
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCollection, useFirestore, useUser, useMemoFirebase, useDoc } from '@/firebase';
import { collectionGroup, doc, query } from 'firebase/firestore';
import type { Order, User } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';

function OrderItemDetails({ item }: { item: any }) {
  return (
    <div className="flex items-center space-x-4">
      <div className="relative h-16 w-12 flex-shrink-0 rounded-sm overflow-hidden">
        {item.bookImageUrl ? (
            <Image src={item.bookImageUrl} alt={item.bookTitle || 'Book cover'} fill className="object-cover" />
        ) : (
            <div className="w-full h-full bg-muted"></div>
        )}
      </div>
      <div className="flex-grow">
        <p className="font-medium">{item.bookTitle || 'Book Title Not Available'}</p>
        <p className="text-sm text-muted-foreground">Qty: {item.quantity}</p>
      </div>
      <p className="text-sm font-medium">${(item.price * item.quantity).toFixed(2)}</p>
    </div>
  );
}


export default function AdminOrdersPage() {
  const router = useRouter();
  const firestore = useFirestore();
  const { user, isUserLoading } = useUser();

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);
  
  const ordersQuery = useMemoFirebase(() => (userData?.isAdmin ? query(collectionGroup(firestore, 'orders')) : null), [firestore, userData?.isAdmin]);
  const { data: orders, isLoading: isLoadingOrders } = useCollection<Order>(ordersQuery);

  useEffect(() => {
    if (isUserLoading || isUserDataLoading) {
      return; // Still loading, do nothing yet.
    }

    if (!user) {
      router.push('/login'); // Not logged in, redirect to login.
      return;
    }

    // Now we know user is loaded and their data is (or isn't) loaded.
    // If userData has loaded and they are NOT an admin, redirect.
    if (!isUserDataLoading && !userData?.isAdmin) {
      router.push('/');
    }
  }, [user, isUserLoading, userData, isUserDataLoading, router]);

  if (isUserLoading || isUserDataLoading || isLoadingOrders) {
    return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Loading...</div>;
  }
  
  if (!userData?.isAdmin) {
    // This is a fallback for the brief moment before the redirect effect runs
    return <div className="container mx-auto px-4 py-12 md:py-20 text-center">Loading...</div>;
  }
  
  const sortedOrders = orders?.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-bold">All Customer Orders</h1>
        <p className="mt-2 text-lg text-muted-foreground">View and manage all orders.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Orders ({orders?.length || 0})</CardTitle>
        </CardHeader>
        <CardContent>
          {sortedOrders && sortedOrders.length > 0 ? (
             <Accordion type="single" collapsible className="w-full">
              {sortedOrders.map((order) => (
                <AccordionItem value={order.id} key={order.id}>
                  <AccordionTrigger>
                    <div className="flex justify-between items-center w-full pr-4">
                        <div className='text-left'>
                            <p className="font-medium">Order #{order.id.slice(0, 7)}</p>
                            <p className="text-sm text-muted-foreground">{format(new Date(order.orderDate), 'PPP')}</p>
                             <p className="text-xs text-muted-foreground">User: {order.userId}</p>
                        </div>
                        <div className='text-right'>
                            <p className="font-semibold">${order.totalAmount.toFixed(2)}</p>
                            <Badge 
                                variant={order.status === 'Delivered' ? 'default' : order.status === 'Cancelled' ? 'destructive' : 'secondary'}
                                className="mt-1"
                            >
                                {order.status}
                            </Badge>
                        </div>
                    </div>
                  </AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4">
                        <p className="text-sm text-muted-foreground">Paid with {order.paymentMethod}</p>
                        <Separator />
                        <div className="space-y-4">
                            {order.items.map(item => <OrderItemDetails key={item.id} item={item} />)}
                        </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          ) : (
            <div className="text-center py-10 text-muted-foreground">
                <p>There are no orders yet.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
