'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useCart, CartItem } from '@/context/CartContext'
import {
  Store,
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ArrowRight,
  Tag,
  Truck,
} from 'lucide-react'

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem } = useCart()

  // Agrupar itens por loja
  const groupedByStore = items.reduce<
    Record<string, { storeName: string; items: CartItem[] }>
  >((acc, item) => {
    if (!acc[item.storeId]) {
      acc[item.storeId] = { storeName: item.storeName, items: [] }
    }
    acc[item.storeId].items.push(item)
    return acc
  }, {})

  const storeGroups = Object.entries(groupedByStore)

  // Frete: grátis se a loja tiver item com frete grátis ou subtotal >= R$ 49
  const totalShipping = storeGroups.reduce((sum, [, group]) => {
    const storeSubtotal = group.items.reduce(
      (s, i) => s + i.price * i.quantity,
      0
    )
    const hasFree =
      group.items.some((i) => i.freeShipping) || storeSubtotal >= 49
    return sum + (hasFree ? 0 : 14.9)
  }, 0)

  const grandTotal = subtotal + totalShipping

  if (items.length === 0) {
    return (
      <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-20 text-center">
        <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-orange-100 text-orange-500">
          <ShoppingBag className="h-10 w-10" />
        </div>
        <h1 className="text-xl font-bold text-slate-900">
          Seu carrinho está vazio
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Explore as ofertas do Good Savings e adicione produtos ao seu carrinho.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-xl bg-orange-600 px-6 py-3 text-sm font-bold text-white hover:bg-orange-700 transition"
        >
          Ir às Compras
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">
        Carrinho de Compras ({items.reduce((a, b) => a + b.quantity, 0)} itens)
      </h1>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
        {/* Lista Agrupada por Loja (8 colunas) */}
        <div className="lg:col-span-8 space-y-5">
          {storeGroups.map(([storeId, group]) => {
            const storeSubtotal = group.items.reduce(
              (s, i) => s + i.price * i.quantity,
              0
            )
            const isFreeShipping =
              group.items.some((i) => i.freeShipping) || storeSubtotal >= 49

            return (
              <div
                key={storeId}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
              >
                {/* Cabeçalho da Loja */}
                <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3">
                  <div className="flex items-center gap-2 font-bold text-slate-800 text-sm">
                    <Store className="h-4 w-4 text-orange-600" />
                    <span>{group.storeName}</span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                    <Truck className="h-3.5 w-3.5" />
                    {isFreeShipping ? 'Frete Grátis' : 'Frete: R$ 14,90'}
                  </span>
                </div>

                {/* Itens desta Loja */}
                <div className="divide-y divide-slate-100">
                  {group.items.map((item) => (
                    <div
                      key={item.variantId}
                      className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex items-center gap-4">
                        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                          {item.image ? (
                            <Image
                              src={item.image}
                              alt={item.title}
                              fill
                              className="object-cover"
                            />
                          ) : (
                            <Tag className="m-auto h-6 w-6 text-slate-400" />
                          )}
                        </div>
                        <div>
                          <Link
                            href={`/product/${item.slug}`}
                            className="font-semibold text-slate-900 hover:text-orange-600 line-clamp-2 text-sm"
                          >
                            {item.title}
                          </Link>
                          <span className="mt-1 inline-block rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">
                            Variação: {item.variantName}
                          </span>
                          <p className="mt-1.5 text-base font-extrabold text-orange-600">
                            R$ {item.price.toFixed(2).replace('.', ',')}
                          </p>
                        </div>
                      </div>

                      {/* Controles de Quantidade e Remoção */}
                      <div className="flex items-center justify-between gap-4 sm:justify-end">
                        <div className="flex items-center rounded-lg border border-slate-300">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity - 1)
                            }
                            className="p-1.5 text-slate-600 hover:bg-slate-100"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="w-8 text-center text-xs font-bold">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.variantId, item.quantity + 1)
                            }
                            className="p-1.5 text-slate-600 hover:bg-slate-100"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeItem(item.variantId)}
                          className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 transition"
                          title="Remover item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>

        {/* Resumo do Pedido (4 colunas) */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Resumo do Pedido
          </h2>

          <div className="space-y-2 border-b border-slate-100 pb-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal dos produtos</span>
              <span>R$ {subtotal.toFixed(2).replace('.', ',')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Frete ({storeGroups.length} loja{storeGroups.length > 1 ? 's' : ''})</span>
              <span className={totalShipping === 0 ? 'font-semibold text-emerald-600' : ''}>
                {totalShipping === 0
                  ? 'Grátis'
                  : `R$ ${totalShipping.toFixed(2).replace('.', ',')}`}
              </span>
            </div>
          </div>

          <div className="flex items-baseline justify-between">
            <span className="text-base font-bold text-slate-900">Total</span>
            <span className="text-2xl font-extrabold text-orange-600">
              R$ {grandTotal.toFixed(2).replace('.', ',')}
            </span>
          </div>

          <Link
            href="/checkout"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-orange-700 transition"
          >
            Continuar para Checkout <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  )
}