import React, { createContext, useContext, useState, useEffect } from 'react';
import { CartItem, MealOption } from '../types';

// Extended CartContext types
interface CartContextType {
  items: CartItem[];
  addItem: (item: Omit<CartItem, 'id'>) => void;
  updateItem: (id: string, updates: Partial<CartItem>) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
  itemCount: number;
  subtotal: number;
  tax: number;
  total: number;
  promoCode: string | null;
  discount: number;
  applyPromoCode: (code: string) => boolean;
  removePromoCode: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// Mock promo codes for demo purposes
const PROMO_CODES = {
  'WELCOME10': 0.10, // 10% off
  'OUTLAW20': 0.20,  // 20% off
  'FREESHIP': 0.05,  // 5% off (simulating free shipping)
};

// Tax rate
const TAX_RATE = 0.0825; // 8.25%

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    const savedCart = localStorage.getItem('cart');
    return savedCart ? JSON.parse(savedCart) : [];
  });

  const [promoCode, setPromoCode] = useState<string | null>(null);
  const [discount, setDiscount] = useState(0);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(items));
  }, [items]);

  // Calculate total number of items in cart
  const itemCount = items.reduce((total, item) => total + item.quantity, 0);

  // Calculate subtotal
  const subtotal = items.reduce((total, item) => total + (item.price * item.quantity), 0);

  // Calculate tax
  const tax = (subtotal - (subtotal * discount)) * TAX_RATE;

  // Calculate total
  const total = (subtotal - (subtotal * discount)) + tax;

  // Apply promo code
  const applyPromoCode = (code: string): boolean => {
    const normalizedCode = code.trim().toUpperCase();
    // @ts-ignore - We know the index signature exists
    if (PROMO_CODES[normalizedCode]) {
      // @ts-ignore - We know the index signature exists
      setDiscount(PROMO_CODES[normalizedCode]);
      setPromoCode(normalizedCode);
      return true;
    }
    return false;
  };

  // Remove promo code
  const removePromoCode = () => {
    setPromoCode(null);
    setDiscount(0);
  };

  // Add a new item to the cart
  const addItem = (item: Omit<CartItem, 'id'>) => {
    const id = crypto.randomUUID();
    
    // Check if the item already exists in the cart (for non-custom items)
    const isCustom = item.customizations && Object.keys(item.customizations).length > 0;
    
    if (!isCustom) {
      const existingItemIndex = items.findIndex(
        (cartItem) => 
          cartItem.name === item.name && 
          (!cartItem.customizations || Object.keys(cartItem.customizations).length === 0) && 
          JSON.stringify(cartItem.customizations) === JSON.stringify(item.customizations)
      );
      
      if (existingItemIndex !== -1) {
        // Update quantity of existing item
        const updatedItems = [...items];
        updatedItems[existingItemIndex].quantity += item.quantity;
        setItems(updatedItems);
        return;
      }
    }
    
    // Add as new item
    setItems([...items, { ...item, id }]);
  };

  // Update an existing item
  const updateItem = (id: string, updates: Partial<CartItem>) => {
    setItems(
      items.map((item) => (item.id === id ? { ...item, ...updates } : item))
    );
  };

  // Remove an item from the cart
  const removeItem = (id: string) => {
    setItems(items.filter((item) => item.id !== id));
  };

  // Clear the entire cart
  const clearCart = () => {
    setItems([]);
    setPromoCode(null);
    setDiscount(0);
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateItem,
        removeItem,
        clearCart,
        itemCount,
        subtotal,
        tax,
        total,
        promoCode,
        discount,
        applyPromoCode,
        removePromoCode
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

// Custom hook to use the cart context
export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
