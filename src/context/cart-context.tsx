
'use client';

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import type { Book, CartItem } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import { useNotifications } from './notification-context';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (book: Book, isEbook?: boolean) => void;
  removeFromCart: (itemId: string) => void;
  updateQuantity: (itemId: string, quantity: number) => void;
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

  const addToCart = (book: Book, isEbook = false) => {
    const cartId = isEbook ? `${book.id}-ebook` : book.id;
    const price = isEbook ? book.ebookPrice : book.discountedPrice;

    if (price === undefined) {
      toast({
        title: 'Error',
        description: 'This item does not have a price.',
        variant: 'destructive',
      });
      return;
    }
    
    toast({
      title: `Added ${isEbook ? 'E-book' : 'Book'} to Cart`,
      description: `"${book.title}" has been added to your cart.`,
    });
    addNotification(`"${book.title}" (${isEbook ? 'E-book' : 'Physical'}) was added to your cart.`);

    setCartItems(prevItems => {
      const existingItem = prevItems.find(item => item.id === cartId);
      if (existingItem) {
        // E-books can only have a quantity of 1
        if (isEbook) return prevItems;
        return prevItems.map(item =>
          item.id === cartId ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prevItems, { id: cartId, book, quantity: 1, isEbook }];
    });
  };

  const removeFromCart = (itemId: string) => {
    const itemToRemove = cartItems.find(item => item.id === itemId);
    if (itemToRemove) {
      toast({
        title: 'Item Removed',
        description: 'The item has been removed from your cart.',
        variant: 'destructive'
      });
      addNotification(`"${itemToRemove.book.title}" was removed from your cart.`);
    }
    setCartItems(prevItems => prevItems.filter(item => item.id !== itemId));
  };

  const updateQuantity = (itemId: string, quantity: number) => {
    const item = cartItems.find(i => i.id === itemId);
    if (item?.isEbook) return; // Cannot update quantity for e-books

    if (quantity <= 0) {
      removeFromCart(itemId);
      return;
    }
    setCartItems(prevItems =>
      prevItems.map(item => (item.id === itemId ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  
  const cartTotal = cartItems.reduce((total, item) => {
      const price = item.isEbook ? item.book.ebookPrice : item.book.discountedPrice;
      if (typeof price !== 'number') return total;
      return total + (price * item.quantity);
  }, 0);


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
