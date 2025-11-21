
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { X, Plus, Minus, ShoppingCart, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/context/cart-context';
import { useNotifications } from '@/context/notification-context';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';
import type { Order, User } from '@/lib/types';
import { LoadingSpinner } from '@/components/loading-spinner';
import { generateOrderConfirmationEmail } from '@/ai/flows/order-confirmation-email';


export default function CartPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const { addNotification } = useNotifications();
  const { toast } = useToast();

  const [step, setStep] = useState<'cart' | 'address'>('cart');
  const [isSaving, setIsSaving] = useState(false);

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);

  const [address, setAddress] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');

  useEffect(() => {
    if (userData) {
      setAddress(userData.address || '');
      setPhoneNumber(userData.phoneNumber || '');
    }
  }, [userData]);

  const shipping = cartItems.length > 0 ? 5.00 : 0;
  const total = cartTotal + shipping;

  const handleProceedToAddress = () => {
    if (!user) {
      toast({
        variant: 'destructive',
        title: 'Authentication Required',
        description: 'Please log in to continue.',
      });
      router.push('/login?redirect=/cart');
      return;
    }
    setStep('address');
  };

  const handlePlaceOrder = async () => {
    if (!user || !address.trim() || !phoneNumber.trim()) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please fill in your address and phone number to place the order.',
      });
      return;
    }

    setIsSaving(true);
    try {
      // Save address to user profile if it's new or changed
      if (address !== userData?.address || phoneNumber !== userData?.phoneNumber) {
        await setDoc(userDocRef, { address, phoneNumber }, { merge: true });
      }

      const ordersCollection = collection(firestore, 'users', user.uid, 'orders');
      const newOrderData: Omit<Order, 'id'> = {
          userId: user.uid,
          email: user.email || 'No email',
          orderDate: new Date().toISOString(),
          totalAmount: total,
          shippingAddress: address,
          paymentMethod: 'COD', // Assuming Cash on Delivery for now
          status: 'Processing',
          items: cartItems.map(item => ({
              id: item.book.id,
              bookId: item.book.id,
              quantity: item.quantity,
              price: item.book.price,
              bookTitle: item.book.title,
              bookImageUrl: item.book.imageUrl,
          })),
      };

      const orderRef = await addDoc(ordersCollection, newOrderData);

      // Simulate sending confirmation email
      try {
        const emailContent = await generateOrderConfirmationEmail({
          orderId: orderRef.id,
          customerName: user.displayName || 'Valued Customer',
          totalAmount: total,
          shippingAddress: address,
          items: cartItems.map(item => ({
            title: item.book.title,
            quantity: item.quantity,
            price: item.book.price
          }))
        });
        console.log("--- SIMULATED EMAIL ---");
        console.log("To:", user.email);
        console.log("Subject:", emailContent.subject);
        console.log("Body:", emailContent.body);
        console.log("-----------------------");
      } catch (emailError) {
        console.error("Failed to generate confirmation email content:", emailError);
        // Don't block the user flow if email generation fails
      }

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
    } finally {
      setIsSaving(false);
    }
  };
  
  if (isUserLoading || isUserDataLoading) {
    return <LoadingSpinner />;
  }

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
        <h1 className="font-headline text-4xl md:text-5xl font-bold">
          {step === 'cart' ? 'Shopping Cart' : 'Shipping Details'}
        </h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          {step === 'cart' ? (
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
          ) : (
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">Shipping Address</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    <div className="space-y-2">
                        <Label htmlFor="phoneNumber">Phone Number</Label>
                        <Input
                        id="phoneNumber"
                        value={phoneNumber}
                        onChange={(e) => setPhoneNumber(e.target.value)}
                        placeholder="e.g., +1 555-555-5555"
                        disabled={isSaving}
                        required
                        />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="address">Full Address</Label>
                        <Textarea
                        id="address"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="123 Bookworm Lane, Reader's City, BK 54321"
                        disabled={isSaving}
                        required
                        rows={4}
                        />
                    </div>
                     <Button onClick={() => setStep('cart')}>Back to Cart</Button>
                </CardContent>
             </Card>
          )}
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
                {step === 'cart' ? (
                    <Button className="w-full" onClick={handleProceedToAddress}>
                        Proceed to Checkout <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                ) : (
                    <Button className="w-full" onClick={handlePlaceOrder} disabled={isSaving}>
                        {isSaving ? 'Placing Order...' : 'Place Order'}
                    </Button>
                )}
             </CardFooter>
           </Card>
        </div>
      </div>
    </div>
  );
}
