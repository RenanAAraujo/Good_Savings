'use client'

import Link from 'next/link'
import { ShoppingBag } from 'lucide-react'
import { useCart } from '@/context/CartContext'

export default function CartBadgeLink() {
  const { totalItems } = useCart()

  return (
    <Link
      href="/cart"
      className="relative flex items-center justify-center rounded-full p-2 hover:bg-orange-600/60 transition"
      aria-label="Carrinho"
    >
      <ShoppingBag className="h-6 w-6" />
      <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[11px] font-bold text-orange-600 shadow">
        {totalItems > 99 ? '99+' : totalItems}
      </span>
    </Link>
  )
}