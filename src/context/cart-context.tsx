
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { Book, CartItem } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useNotifications } from './notification-context';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (book: Book) => void;
  removeFromCart: (bookId: string) => void;
  updateQuantity: (bookId: string, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  cartTotal: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const { toast } = useToast();
  const { addNotification } = useNotifications();

  useEffect(() => {
    // You could load cart from localStorage here if you wanted persistence
  }, []);

  const addToCart = (book: Book) => {
    toast({
      title: 'Added to Cart',
      description: `"${book.title}" has been added to your cart.`,
    });
    addNotification(`"${book.title}" was added to your cart.`);

    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === book.id);
      if (existingItem) {
        return prevItems.map(item =>
          item.id === book.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevItems, { id: book.id, book, quantity: 1 }];
    });
  };

  const removeFromCart = (bookId: string) => {
    const itemToRemove = cartItems.find(item => item.id === bookId);
    if (itemToRemove) {
      toast({
        title: 'Item Removed',
        description: 'The item has been removed from your cart.',
        variant: 'destructive'
      });
      addNotification(`"${itemToRemove.book.title}" was removed from your cart.`);
    }
    setCartItems(prevItems => prevItems.filter(item => item.id !== bookId));
  };

  const updateQuantity = (bookId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(bookId);
      return;
    }
    setCartItems(prevItems =>
      prevItems.map(item => (item.id === bookId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const cartTotal = cartItems.reduce((total, item) => total + item.book.discountedPrice * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        cartTotal
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
