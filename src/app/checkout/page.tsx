
'use client';

import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useCart } from '@/context/cart-context';
import { useNotifications } from '@/context/notification-context';
import { useToast } from '@/hooks/use-toast';
import { useUser, useFirestore, useDoc, useMemoFirebase } from '@/firebase';
import { collection, addDoc, doc, setDoc } from 'firebase/firestore';
import type { Order, User, Address } from '@/lib/types';
import { LoadingSpinner } from '@/components/loading-spinner';
import { generateOrderConfirmationEmail } from '@/ai/flows/order-confirmation-email';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useEffect, useState } from 'react';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';

const addressSchema = z.object({
  fullName: z.string().min(2, { message: "Full name must be at least 2 characters." }),
  mobileNumber: z.string().min(10, { message: "Please enter a valid mobile number." }),
  country: z.string().min(2, { message: "Please enter a country." }),
  pincode: z.string().min(4, { message: "Please enter a valid pincode." }),
  flat: z.string().min(2, { message: "Please enter your house/flat number." }),
  area: z.string().min(3, { message: "Please enter your area/street." }),
  landmark: z.string().optional(),
  city: z.string().min(2, { message: "Please enter a city." }),
  state: z.string().min(2, { message: "Please enter a state." }),
});

type CheckoutStep = 'address' | 'payment';

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const { cartItems, cartTotal, clearCart } = useCart();
  const { addNotification } = useNotifications();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [step, setStep] = useState<CheckoutStep>('address');
  const [paymentMethod, setPaymentMethod] = useState<Order['paymentMethod']>('COD');

  const userDocRef = useMemoFirebase(() => (user ? doc(firestore, 'users', user.uid) : null), [user, firestore]);
  const { data: userData, isLoading: isUserDataLoading } = useDoc<User>(userDocRef);

  const form = useForm<z.infer<typeof addressSchema>>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      fullName: '',
      mobileNumber: '',
      country: '',
      pincode: '',
      flat: '',
      area: '',
      landmark: '',
      city: '',
      state: '',
    },
  });

  useEffect(() => {
    if (userData) {
      form.reset({
        fullName: userData.name || '',
        mobileNumber: userData.phoneNumber || '',
        country: userData.address?.country || 'India',
        pincode: userData.address?.pincode || '',
        flat: userData.address?.flat || '',
        area: userData.address?.area || '',
        landmark: userData.address?.landmark || '',
        city: userData.address?.city || '',
        state: userData.address?.state || '',
      });
    }
  }, [userData, form]);
  
  useEffect(() => {
    if (!isUserLoading && !user) {
      router.push('/login?redirect=/checkout');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    if (!isUserLoading && !isUserDataLoading && cartItems.length === 0) {
      router.push('/books');
    }
  }, [isUserLoading, isUserDataLoading, cartItems.length, router]);


  const shipping = cartItems.length > 0 ? 5.00 : 0;
  const total = cartTotal + shipping;
  
  const handleAddressSubmit = (values: z.infer<typeof addressSchema>) => {
    // This function just moves to the next step
    setStep('payment');
  }

  async function handlePlaceOrder() {
    if (!user || !userDocRef) {
      toast({ variant: 'destructive', title: 'Authentication Error', description: 'You must be logged in to place an order.' });
      return;
    }
    setIsSubmitting(true);
    const addressValues = form.getValues();

    try {
        await setDoc(userDocRef, { address: addressValues, phoneNumber: addressValues.mobileNumber, name: addressValues.fullName }, { merge: true });
        
        const ordersCollection = collection(firestore, 'users', user.uid, 'orders');
        const newOrder: Omit<Order, 'id'> = {
            userId: user.uid,
            email: user.email || 'No email',
            orderDate: new Date().toISOString(),
            totalAmount: total,
            shippingAddress: addressValues,
            paymentMethod: paymentMethod,
            status: 'Processing',
            items: cartItems.map(item => ({
                id: item.book.id,
                bookId: item.book.id,
                quantity: item.quantity,
                price: item.book.discountedPrice,
                bookTitle: item.book.title,
                bookImageUrl: item.book.imageUrl,
            })),
        };

        const orderRef = await addDoc(ordersCollection, newOrder);

        try {
            const emailContent = await generateOrderConfirmationEmail({
              orderId: orderRef.id,
              customerName: addressValues.fullName,
              totalAmount: total,
              shippingAddress: `${addressValues.flat}, ${addressValues.area}, ${addressValues.city}, ${addressValues.state} ${addressValues.pincode}`,
              items: cartItems.map(item => ({ title: item.book.title, quantity: item.quantity, price: item.book.discountedPrice }))
            });
            console.log("--- SIMULATED EMAIL ---", emailContent);
        } catch (emailError) {
            console.error("Failed to generate confirmation email:", emailError);
        }

        clearCart();
        addNotification('Your order has been confirmed!');
        toast({ title: 'Order Placed!', description: 'Your books are on their way!' });
        router.push('/profile?tab=orders');

    } catch (e: any) {
        toast({ variant: 'destructive', title: 'Checkout Failed', description: e.message || 'Could not place your order.' });
    } finally {
      setIsSubmitting(false);
    }
  }
  
  if (isUserLoading || isUserDataLoading || !user || cartItems.length === 0) {
    return <LoadingSpinner />;
  }
  
  const addressValues = form.getValues();

  return (
    <div className="container mx-auto px-4 py-12 md:py-20">
      <div className="text-center mb-12">
        <h1 className="font-headline text-4xl md:text-5xl font-bold">
          {step === 'address' ? 'Shipping Details' : 'Payment Method'}
        </h1>
      </div>

      <div className="grid lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">
                       {step === 'address' ? 'Delivery Address' : 'Confirm Order'}
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {step === 'address' ? (
                        <Form {...form}>
                            <form id="address-form" onSubmit={form.handleSubmit(handleAddressSubmit)} className="space-y-4">
                               <div className="grid md:grid-cols-2 gap-4">
                                    <FormField control={form.control} name="country" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Country</FormLabel>
                                            <FormControl><Input placeholder="e.g. India" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}/>
                                    <FormField control={form.control} name="fullName" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Full Name</FormLabel>
                                            <FormControl><Input placeholder="e.g. Jane Doe" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}/>
                               </div>
                                 <FormField control={form.control} name="mobileNumber" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Mobile Number</FormLabel>
                                        <FormControl><Input type="tel" placeholder="e.g. 123-456-7890" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="flat" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Flat, House no., Building, Company, Apartment</FormLabel>
                                        <FormControl><Input {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                <FormField control={form.control} name="area" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Area, Street, Sector, Village</FormLabel>
                                        <FormControl><Input {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                 <FormField control={form.control} name="landmark" render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Landmark</FormLabel>
                                        <FormControl><Input placeholder="e.g. Near City Park" {...field} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}/>
                                 <div className="grid md:grid-cols-3 gap-4">
                                    <FormField control={form.control} name="pincode" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Pincode</FormLabel>
                                            <FormControl><Input {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}/>
                                    <FormField control={form.control} name="city" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Town/City</FormLabel>
                                            <FormControl><Input {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}/>
                                    <FormField control={form.control} name="state" render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>State</FormLabel>
                                            <FormControl><Input {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}/>
                                </div>
                            </form>
                        </Form>
                    ) : (
                        <div className="space-y-6">
                            <div>
                                <h3 className="font-semibold mb-2">Shipping to:</h3>
                                <div className="text-sm text-muted-foreground p-4 rounded-md border bg-muted">
                                    <p className="font-bold">{addressValues.fullName}</p>
                                    <p>{addressValues.flat}, {addressValues.area}</p>
                                    <p>{addressValues.city}, {addressValues.state} - {addressValues.pincode}</p>
                                    <p>{addressValues.country}</p>
                                    <p>Mobile: {addressValues.mobileNumber}</p>
                                </div>
                                <Button variant="link" className="p-0 h-auto mt-2" onClick={() => setStep('address')}>Edit Address</Button>
                            </div>
                            <Separator />
                            <div>
                                <h3 className="font-semibold mb-4">Choose Payment Method</h3>
                                <RadioGroup defaultValue="COD" onValueChange={(value: Order['paymentMethod']) => setPaymentMethod(value)}>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="COD" id="cod" />
                                        <Label htmlFor="cod">Cash on Delivery</Label>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <RadioGroupItem value="Online" id="online" disabled />
                                        <Label htmlFor="online" className="text-muted-foreground">Online Pay (Coming Soon)</Label>
                                    </div>
                                </RadioGroup>
                            </div>
                        </div>
                    )}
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
                 <span className="font-medium">₹{cartTotal.toFixed(2)}</span>
               </div>
               <div className="flex justify-between">
                 <span>Shipping</span>
                 <span className="font-medium">₹{shipping.toFixed(2)}</span>
               </div>
               <Separator />
               <div className="flex justify-between text-lg font-bold">
                 <span>Total</span>
                 <span>₹{total.toFixed(2)}</span>
               </div>
             </CardContent>
             <CardFooter>
                {step === 'address' ? (
                     <Button type="submit" form="address-form" className="w-full" disabled={isSubmitting}>
                        Confirm Address
                    </Button>
                ) : (
                    <Button className="w-full" onClick={handlePlaceOrder} disabled={isSubmitting}>
                        {isSubmitting ? 'Placing Order...' : 'Place Order'}
                    </Button>
                )}
             </CardFooter>
           </Card>
        </div>
      </div>
    </div>
  );
}

    