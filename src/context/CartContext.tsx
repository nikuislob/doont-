import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { Product } from '../data/products'

export type CartItem = {
  product: Product
  qty: number
}

type CartContextValue = {
  items: CartItem[]
  addItem: (product: Product, qty?: number) => void
  removeItem: (productId: number) => void
  setQty: (productId: number, qty: number) => void
  clear: () => void
  totalItems: number
  subtotal: number
}

const STORAGE_KEY = 'meesho-clone-cart'
const CartContext = createContext<CartContextValue | null>(null)

function loadCart(): CartItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as CartItem[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => loadCart())

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const value = useMemo<CartContextValue>(() => {
    const addItem = (product: Product, qty = 1) => {
      setItems((prev) => {
        const existing = prev.find((i) => i.product.id === product.id)
        if (existing) {
          return prev.map((i) =>
            i.product.id === product.id ? { ...i, qty: i.qty + qty } : i,
          )
        }
        return [...prev, { product, qty }]
      })
    }

    const removeItem = (productId: number) => {
      setItems((prev) => prev.filter((i) => i.product.id !== productId))
    }

    const setQty = (productId: number, qty: number) => {
      if (qty <= 0) {
        removeItem(productId)
        return
      }
      setItems((prev) =>
        prev.map((i) => (i.product.id === productId ? { ...i, qty } : i)),
      )
    }

    const clear = () => setItems([])

    const totalItems = items.reduce((sum, i) => sum + i.qty, 0)
    const subtotal = items.reduce((sum, i) => sum + i.product.price * i.qty, 0)

    return {
      items,
      addItem,
      removeItem,
      setQty,
      clear,
      totalItems,
      subtotal,
    }
  }, [items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart must be used within CartProvider')
  return ctx
}
