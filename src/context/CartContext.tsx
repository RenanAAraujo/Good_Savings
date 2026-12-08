'use client'

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react'

export interface CartItem {
  productId: string
  variantId: string
  title: string
  variantName: string
  slug: string
  price: number
  image: string | null
  quantity: number
  maxStock: number
  freeShipping: boolean
  storeId: string
  storeName: string
}

interface CartContextType {
  items: CartItem[]
  totalItems: number
  subtotal: number
  addItem: (item: CartItem) => void
  removeItem: (variantId: string) => void
  updateQuantity: (variantId: string, quantity: number) => void
  clearCart: () => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([])
  const [isLoaded, setIsLoaded] = useState(false)

  // Carrega do localStorage na montagem
  useEffect(() => {
    try {
      const saved = localStorage.getItem('good-savings-cart')
      if (saved) {
        setItems(JSON.parse(saved))
      }
    } catch (err) {
      console.error('Erro ao ler carrinho:', err)
    } finally {
      setIsLoaded(true)
    }
  }, [])

  // Salva no localStorage sempre que mudar
  useEffect(() => {
    if (!isLoaded) return
    try {
      localStorage.setItem('good-savings-cart', JSON.stringify(items))
    } catch (err) {
      console.error('Erro ao salvar carrinho:', err)
    }
  }, [items, isLoaded])

  function addItem(newItem: CartItem) {
    setItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) => i.variantId === newItem.variantId
      )
      if (existingIndex > -1) {
        const updated = [...prev]
        const nextQty = Math.min(
          updated[existingIndex].quantity + newItem.quantity,
          newItem.maxStock
        )
        updated[existingIndex] = { ...updated[existingIndex], quantity: nextQty }
        return updated
      }
      return [...prev, newItem]
    })
  }

  function removeItem(variantId: string) {
    setItems((prev) => prev.filter((i) => i.variantId !== variantId))
  }

  function updateQuantity(variantId: string, quantity: number) {
    if (quantity <= 0) {
      removeItem(variantId)
      return
    }
    setItems((prev) =>
      prev.map((item) =>
        item.variantId === variantId
          ? { ...item, quantity: Math.min(quantity, item.maxStock) }
          : item
      )
    )
  }

  function clearCart() {
    setItems([])
  }

  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0)
  const subtotal = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0
  )

  return (
    <CartContext.Provider
      value={{
        items,
        totalItems,
        subtotal,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error('useCart deve ser usado dentro de um CartProvider')
  }
  return context
}