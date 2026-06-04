'use client';

import { createContext, useContext, useReducer, useEffect } from 'react';

export type CartItem = {
  id: string;
  productId: string;
  name: string;
  price: number;
  image?: string;
  quantity: number;
};

type CartState = {
  items: CartItem[];
};

type CartAction =
  | {
      type: 'ADD_TO_CART';
      payload: Omit<CartItem, 'quantity'>;
    }
  | {
      type: 'REMOVE_FROM_CART';
      payload: string;
    }
  | {
      type: 'LOAD_CART';
      payload: CartItem[];
    }
  | {
      type: 'CLEAR_CART';
    };

type CartContextValue = {
  items: CartItem[];
  cartCount: number;
  addToCart: (item: Omit<CartItem, 'quantity'>) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
};

const initialState: CartState = {
  items: [],
};

const CartContext = createContext<CartContextValue | undefined>(undefined);

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_TO_CART': {
      const existingItem = state.items.find(
        (item) => item.id === action.payload.id
      );

      if (existingItem) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === action.payload.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          ),
        };
      }

      return {
        ...state,
        items: [
          ...state.items,
          {
            ...action.payload,
            quantity: 1,
          },
        ],
      };
    }
    case 'REMOVE_FROM_CART':
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      };
    case 'LOAD_CART':
      return {
        ...state,
        items: action.payload,
      };
    case 'CLEAR_CART':
      return {
        ...state,
        items: [],
      };
    default:
      return state;
  }
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  // Get current user ID for cart key
  const getCurrentUserId = () => {
    if (typeof window === 'undefined') return null;
    const user = localStorage.getItem('user');
    if (user) {
      try {
        const parsedUser = JSON.parse(user);
        return parsedUser.id;
      } catch {
        return null;
      }
    }
    return null;
  };

  const getCartKey = (userId?: string | null) => {
    const id = userId || getCurrentUserId();
    return id ? `cart_${id}` : 'cart';
  };

  // Load cart from localStorage on mount
  useEffect(() => {
    const cartKey = getCartKey();
    const savedCart = localStorage.getItem(cartKey);
    if (savedCart) {
      try {
        const cartItems = JSON.parse(savedCart);
        dispatch({ type: 'LOAD_CART', payload: cartItems });
      } catch {
        localStorage.removeItem(cartKey);
      }
    }
  }, []);

  // Reload cart when user logs in or out
  useEffect(() => {
    const handleUserLogin = () => {
      const userId = getCurrentUserId();
      const cartKey = getCartKey(userId);
      const savedCart = localStorage.getItem(cartKey);
      if (savedCart) {
        try {
          const cartItems = JSON.parse(savedCart);
          dispatch({ type: 'LOAD_CART', payload: cartItems });
        } catch {
          localStorage.removeItem(cartKey);
        }
      } else {
        dispatch({ type: 'LOAD_CART', payload: [] });
      }
    };

    const handleUserLogout = () => {
      dispatch({ type: 'CLEAR_CART' });
    };

    window.addEventListener('userLogin', handleUserLogin);
    window.addEventListener('userLogout', handleUserLogout);

    return () => {
      window.removeEventListener('userLogin', handleUserLogin);
      window.removeEventListener('userLogout', handleUserLogout);
    };
  }, []);

  // Save cart to localStorage whenever it changes (with user ID)
  useEffect(() => {
    const cartKey = getCartKey();
    localStorage.setItem(cartKey, JSON.stringify(state.items));
  }, [state.items]);

  const addToCart = (item: Omit<CartItem, 'quantity'>) => {
    dispatch({ type: 'ADD_TO_CART', payload: item });
  };

  const removeFromCart = (id: string) => {
    dispatch({ type: 'REMOVE_FROM_CART', payload: id });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const cartCount = state.items.reduce(
    (count, item) => count + item.quantity,
    0
  );

  return (
    <CartContext.Provider
      value={{
        items: state.items,
        cartCount,
        addToCart,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
