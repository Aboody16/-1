import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { ADMIN_EMAIL, auth, googleProvider } from './firebase';
import { DEFAULT_SETTINGS, SEED_CATEGORIES, SEED_PRODUCTS, SEED_REVIEWS } from './seedData';
import { fetchStorefrontData } from './storeService';
import type { CartItem, Category, Product, Review, StoreSettings } from './types';

export interface RouteState {
  path: string;
  query: URLSearchParams;
}

interface StoreContextValue {
  route: RouteState;
  navigate: (to: string) => void;
  loading: boolean;
  fromFirestore: boolean;
  categories: Category[];
  products: Product[];
  reviews: Review[];
  settings: StoreSettings;
  refreshStorefront: () => Promise<void>;
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  setSettings: React.Dispatch<React.SetStateAction<StoreSettings>>;
  cart: CartItem[];
  cartCount: number;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (item: CartItem, openDrawer?: boolean) => void;
  updateCartQty: (productId: string, color: string, qty: number) => void;
  removeFromCart: (productId: string, color: string) => void;
  clearCart: () => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  loginWithGoogle: () => Promise<void>;
  logout: () => Promise<void>;
  toast: string | null;
  showToast: (msg: string) => void;
}

const CART_STORAGE_KEY = 'highmax_cart_v1';

const StoreContext = createContext<StoreContextValue | null>(null);

function parseCurrentRoute(): RouteState {
  const hash = window.location.hash.replace(/^#/, '');
  const raw = hash || '/';
  const [pathPart, queryPart] = raw.split('?');
  return {
    path: pathPart.startsWith('/') ? pathPart : `/${pathPart}`,
    query: new URLSearchParams(queryPart || ''),
  };
}

function loadSavedCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [route, setRoute] = useState<RouteState>(() => parseCurrentRoute());
  const [loading, setLoading] = useState(true);
  const [fromFirestore, setFromFirestore] = useState(false);
  const [categories, setCategories] = useState<Category[]>(SEED_CATEGORIES);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [reviews, setReviews] = useState<Review[]>(SEED_REVIEWS);
  const [settings, setSettings] = useState<StoreSettings>(DEFAULT_SETTINGS);
  const [cart, setCart] = useState<CartItem[]>(() => loadSavedCart());
  const [cartOpen, setCartOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    const onHashChange = () => {
      setRoute(parseCurrentRoute());
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((to: string) => {
    const normalized = to.startsWith('/') ? to : `/${to}`;
    window.location.hash = normalized;
    setRoute(parseCurrentRoute());
    setCartOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const refreshStorefront = useCallback(async () => {
    setLoading(true);
    try {
      const data = await fetchStorefrontData();
      setCategories(data.categories);
      setProducts(data.products);
      setReviews(data.reviews);
      setSettings(data.settings);
      setFromFirestore(data.fromFirestore);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshStorefront();
  }, [refreshStorefront]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  const addToCart = useCallback(
    (incoming: CartItem, openDrawer = true) => {
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) => i.productId === incoming.productId && i.color === incoming.color
        );
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: Math.min(99, next[idx].qty + incoming.qty) };
          return next;
        }
        return [...prev, { ...incoming, qty: Math.max(1, Math.min(99, incoming.qty)) }];
      });
      showToast(`تمت إضافة "${incoming.name}" إلى السلة`);
      if (openDrawer) setCartOpen(true);
    },
    [showToast]
  );

  const updateCartQty = useCallback((productId: string, color: string, qty: number) => {
    setCart((prev) =>
      qty <= 0
        ? prev.filter((i) => !(i.productId === productId && i.color === color))
        : prev.map((i) =>
            i.productId === productId && i.color === color
              ? { ...i, qty: Math.min(99, qty) }
              : i
          )
    );
  }, []);

  const removeFromCart = useCallback((productId: string, color: string) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.color === color)));
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const loginWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
  }, []);

  const isAdmin = useMemo(
    () => Boolean(user && user.emailVerified && user.email === ADMIN_EMAIL),
    [user]
  );

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.qty, 0), [cart]);

  const value = useMemo<StoreContextValue>(
    () => ({
      route,
      navigate,
      loading,
      fromFirestore,
      categories,
      products,
      reviews,
      settings,
      refreshStorefront,
      setProducts,
      setSettings,
      cart,
      cartCount,
      cartOpen,
      setCartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      user,
      authReady,
      isAdmin,
      loginWithGoogle,
      logout,
      toast,
      showToast,
    }),
    [
      route,
      navigate,
      loading,
      fromFirestore,
      categories,
      products,
      reviews,
      settings,
      refreshStorefront,
      cart,
      cartCount,
      cartOpen,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      user,
      authReady,
      isAdmin,
      loginWithGoogle,
      logout,
      toast,
      showToast,
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used within StoreProvider');
  return ctx;
}
