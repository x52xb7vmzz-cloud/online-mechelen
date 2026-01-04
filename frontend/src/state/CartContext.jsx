import { createContext, useContext, useMemo, useReducer } from 'react';

const CartContext = createContext(null);

function initCart() {
  if (typeof window === 'undefined') {
    return { items: [] };
  }
  const stored = window.localStorage.getItem('online.cart');
  if (!stored) {
    return { items: [] };
  }
  try {
    const parsed = JSON.parse(stored);
    return parsed || { items: [] };
  } catch (error) {
    return { items: [] };
  }
}

function persistCart(state) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem('online.cart', JSON.stringify(state));
  }
}

function reducer(state, action) {
  switch (action.type) {
    case 'add': {
      const existing = state.items.find((item) => item.id === action.item.id);
      let items;
      if (existing) {
        items = state.items.map((item) =>
          item.id === action.item.id
            ? { ...item, quantity: item.quantity + action.quantity }
            : item
        );
      } else {
        items = [...state.items, { ...action.item, quantity: action.quantity }];
      }
      const next = { ...state, items };
      persistCart(next);
      return next;
    }
    case 'update': {
      const items = state.items
        .map((item) =>
          item.id === action.id ? { ...item, quantity: action.quantity } : item
        )
        .filter((item) => item.quantity > 0);
      const next = { ...state, items };
      persistCart(next);
      return next;
    }
    case 'remove': {
      const items = state.items.filter((item) => item.id !== action.id);
      const next = { ...state, items };
      persistCart(next);
      return next;
    }
    case 'clear': {
      const next = { items: [] };
      persistCart(next);
      return next;
    }
    default:
      return state;
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, initCart);

  const value = useMemo(() => {
    const itemCount = state.items.reduce((sum, item) => sum + item.quantity, 0);
    const totalCents = state.items.reduce(
      (sum, item) => sum + item.priceCents * item.quantity,
      0
    );

    return {
      items: state.items,
      itemCount,
      totalCents,
      addItem: (item, quantity = 1) => dispatch({ type: 'add', item, quantity }),
      updateItem: (id, quantity) => dispatch({ type: 'update', id, quantity }),
      removeItem: (id) => dispatch({ type: 'remove', id }),
      clear: () => dispatch({ type: 'clear' })
    };
  }, [state]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
}
