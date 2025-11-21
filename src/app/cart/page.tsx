'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { X, Plus, Minus, ShoppingCart, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/context/cart-context';
import { useNotifications } from '@/context/notification-context';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, addDocumentNonBlocking } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';
import type { Order } from '@/lib/types';

export default function CartPage() {
  const router = useRouter();
  const { user } = useUser();
  const firestore = useFirestore();
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const { addNotification } = useNotifications();
  const { toast } = useToast();

  const shipping = cartItems.length > 0 ? 5.00 : 0;
  const total = cartTotal + shipping;

  const handleCheckout = async () => {
    if (cartItems.length === 0) return;
    
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Required',
        description: 'Please log in to proceed with your order.',
      });
      router.push('/login');
      return;
    }

    try {
        const ordersCollection = collection(firestore, 'users', user.uid, 'orders');
        const newOrder: Omit<Order, 'id'> = {
            userId: user.uid,
            orderDate: new Date().toISOString(),
            totalAmount: total,
            paymentMethod: 'COD', // Assuming Cash on Delivery for now
            status: 'Processing',
            items: cartItems.map(item => ({
                id: item.book.id, // Using book id as order item id for simplicity
                bookId: item.book.id,
                quantity: item.quantity,
                price: item.book.price,
                bookTitle: item.book.title,
                bookImageUrl: item.book.imageUrl,
            })),
        };

      await addDoc(ordersCollection, newOrder);

      // In a real app, this is where you'd trigger payment processing.
      // For this demo, we'll just show notifications and clear the cart.
      clearCart();
      addNotification('Your order has been confirmed!');

      toast({
        title: 'Order Placed!',
        description: 'Thank you for your purchase. Your books are on their way!',
      });
      
      router.push('/profile?tab=orders');

    } catch (e: any) {
        toast({
            variant: 'destructive',
            title: 'Checkout Failed',
            description: e.message || 'Could not place your order. Please try again.',
        });
    }
  };

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-12 md:py-20 text-center">
        <ShoppingCart className="mx-auto h-16 w-16 text-muted-foreground" />
        <h1 className="font-headline text-3xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-lg text-muted-foreground">Looks like you haven't added anything to your cart yet.</p>
        <Button asChild className="mt-6">
          <Link href="/books">Continue Shopping</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-bold">Shopping Cart</h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <Card>
            <CardContent className="p-0">
              <div className="divide-y divide-border">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-center p-6 space-x-6">
                    <div className="relative h-24 w-16 rounded-md overflow-hidden flex-shrink-0">
                      <Image
                        src={item.book.imageUrl}
                        alt={item.book.title}
                        fill
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-grow">
                      <h3 className="font-semibold">{item.book.title}</h3>
                      <p className="text-sm text-muted-foreground">{item.book.author}</p>
                      <p className="text-sm font-medium mt-1">${item.book.price.toFixed(2)}</p>
                    </div>
                    <div className="flex items-center gap-2">
                       <Button variant="outline" size="icon" className="h-8 w-8 flex-shrink-0" onClick={() => updateQuantity(item.id, item.quantity - 1)}>
                         <Minus className="h-4 w-4" />
                       </Button>
                       <Input
                         type="number"
                         value={item.quantity}
                         onChange={(e) => updateQuantity(item.id, parseInt(e.target.value, 10) || 1)}
                         className="h-8 w-14 text-center"
                         min="1"
                       />
                       <Button variant="outline" size="icon" className="h-8 w-8 flex-shrink-0" onClick={() => updateQuantity(item.id, item.quantity + 1)}>
                         <Plus className="h-4 w-4" />
                       </Button>
                    </div>
                    <p className="font-semibold w-24 text-right">${(item.book.price * item.quantity).toFixed(2)}</p>
                    <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-destructive" onClick={() => removeFromCart(item.id)}>
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        
        <div className="lg:col-span-1">
           <Card className="sticky top-24">
             <CardHeader>
               <CardTitle className="font-headline text-2xl">Order Summary</CardTitle>
             </CardHeader>
             <CardContent className="space-y-4">
               <div className="flex justify-between">
                 <span>Subtotal</span>
                 <span className="font-medium">${cartTotal.toFixed(2)}</span>
               </div>
               <div className="flex justify-between">
                 <span>Shipping</span>
                 <span className="font-medium">${shipping.toFixed(2)}</span>
               </div>
               <Separator />
               <div className="flex justify-between text-lg font-bold">
                 <span>Total</span>
                 <span>${total.toFixed(2)}</span>
               </div>
             </CardContent>
             <CardFooter>
               <Button className="w-full" onClick={handleCheckout}>
                 Proceed to Checkout <ArrowRight className="ml-2 h-4 w-4" />
               </Button>
             </CardFooter>
           </Card>
        </div>
      </div>
    </div>
  );
}
