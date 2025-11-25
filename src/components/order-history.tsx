
'use client';

import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import type { Order, OrderItem } from '@/lib/types';
import { collection } from 'firebase/firestore';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import Image from 'next/image';
import { Separator } from './ui/separator';

function OrderItemDetails({ item }: { item: OrderItem }) {
  // In a real app, you might fetch the book details if they are not denormalized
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
      <p className="text-sm font-medium">₹{(item.price * item.quantity).toFixed(2)}</p>
    </div>
  );
}


export function OrderHistory() {
  const { user } = useUser();
  const firestore = useFirestore();

  const ordersQuery = useMemoFirebase(
    () => (user ? collection(firestore, 'users', user.uid, 'orders') : null),
    [user, firestore]
  );
  const { data: orders, isLoading } = useCollection<Order>(ordersQuery);

  if (isLoading) {
    return <div className="text-center p-8">Loading order history...</div>;
  }

  if (!orders || orders.length === 0) {
    return <div className="text-center p-8 text-muted-foreground">You have no past orders.</div>;
  }

  // Sort orders by date, newest first
  const sortedOrders = orders.sort((a, b) => new Date(b.orderDate).getTime() - new Date(a.orderDate).getTime());

  return (
    <Accordion type="single" collapsible className="w-full">
      {sortedOrders.map((order) => (
        <AccordionItem value={order.id} key={order.id}>
          <AccordionTrigger>
            <div className="flex justify-between items-center w-full pr-4">
                <div className='text-left'>
                    <p className="font-medium">Order #{order.id.slice(0, 7)}</p>
                    <p className="text-sm text-muted-foreground">{format(new Date(order.orderDate), 'PPP')}</p>
                </div>
                <div className='text-right'>
                    <p className="font-semibold">₹{order.totalAmount.toFixed(2)}</p>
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
  );
}

    