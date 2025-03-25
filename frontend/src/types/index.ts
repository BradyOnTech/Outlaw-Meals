// Common types used throughout the application

// User related types
export interface User {
  id: number;
  email: string;
  firstName?: string;
  lastName?: string;
  isAuthenticated: boolean;
}

// Authentication related types
export interface AuthState {
  isAuthenticated: boolean;
  user: User | null;
  loading: boolean;
  error: string | null;
}

// Meal related types
export interface NutritionInfo {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  fiber?: number;
  sugar?: number;
  sodium?: number;
}

export interface Meal {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category_id: number;
  nutrition: NutritionInfo;
  ingredients: string[];
  tags: string[];
}

export interface MealBase {
  id: number;
  name: string;
  description: string;
  image: string;
  basePrice: number;
}

export interface MealOption {
  id: number;
  name: string;
  description?: string;
  price: number;
  image?: string;
  nutrition?: NutritionInfo;
}

// Cart related types
export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
  customizations?: {
    base?: MealOption;
    protein?: MealOption;
    sides?: MealOption[];
    toppings?: MealOption[];
    extras?: MealOption[];
  };
}

export interface CartState {
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  promoCode?: string;
  discount?: number;
}

// Checkout related types
export interface Address {
  street: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
}

export interface PaymentMethod {
  type: 'credit_card' | 'paypal';
  cardNumber?: string;
  expiryDate?: string;
  cvv?: string;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  tax: number;
  total: number;
  discount?: number;
  shippingAddress: Address;
  billingAddress: Address;
  paymentMethod: PaymentMethod;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';
  createdAt: string;
  updatedAt: string;
}
