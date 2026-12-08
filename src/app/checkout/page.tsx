'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useCart, CartItem } from '@/context/CartContext'
import { createClient } from '@/utils/supabase/client'
import {
  MapPin,
  CreditCard,
  QrCode,
  ShieldCheck,
  Loader2,
  CheckCircle2,
} from 'lucide-react'

export default function CheckoutPage() {
  const router = useRouter()
  const supabase = createClient()
  const { items, subtotal, clearCart } = useCart()

  const [cep, setCep] = useState('')
  const [street, setStreet] = useState('')
  const [number, setNumber] = useState('')
  const [neighborhood, setNeighborhood] = useState('')
  const [city, setCity] = useState('')
  const [state, setState] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'credit_card'>('pix')

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [orderSuccessId, setOrderSuccessId] = useState<string | null>(null)

  // Agrupamento por loja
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

  const storeCalculations = storeGroups.map(([storeId, group]) => {
    const storeSubtotal = group.items.reduce(
      (s, i) => s + i.price * i.quantity,
      0
    )
    const shippingCost =
      group.items.some((i) => i.freeShipping) || storeSubtotal >= 49 ? 0 : 14.9
    return {
      storeId,
      storeName: group.storeName,
      items: group.items,
      subtotal: storeSubtotal,
      shippingCost,
    }
  })

  const totalShipping = storeCalculations.reduce(
    (sum, s) => sum + s.shippingCost,
    0
  )
  const grandTotal = subtotal + totalShipping

  async function handleFinishOrder(e: React.FormEvent) {
    e.preventDefault()
    if (items.length === 0) return

    setLoading(true)
    setError(null)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      router.push('/login')
      return
    }

    // 1. Criar pedido principal (orders)
    const { data: order, error: orderError } = await supabase
      .from('orders')
      .insert({
        buyer_id: user.id,
        total_amount: grandTotal,
        shipping_address: {
          cep,
          street,
          number,
          neighborhood,
          city,
          state,
        },
        payment_method: paymentMethod,
        payment_status: 'paid', // Simulação de aprovação instantânea
      })
      .select('id')
      .single()

    if (orderError || !order) {
      setError('Erro ao criar pedido: ' + orderError?.message)
      setLoading(false)
      return
    }

    // 2. Criar sub-pedidos por loja (store_orders) e itens (order_items)
    for (const storeGroup of storeCalculations) {
      const { data: storeOrder, error: storeOrderError } = await supabase
        .from('store_orders')
        .insert({
          order_id: order.id,
          store_id: storeGroup.storeId,
          subtotal: storeGroup.subtotal,
          shipping_cost: storeGroup.shippingCost,
          status: 'processing', // Já pago -> Preparando envio
        })
        .select('id')
        .single()

      if (storeOrderError || !storeOrder) {
        setError('Erro ao registrar sub-pedido: ' + storeOrderError?.message)
        setLoading(false)
        return
      }

      const orderItemsPayload = storeGroup.items.map((item) => ({
        store_order_id: storeOrder.id,
        product_id: item.productId,
        variant_id: item.variantId,
        quantity: item.quantity,
        unit_price: item.price,
      }))

      await supabase.from('order_items').insert(orderItemsPayload)
    }

    clearCart()
    setOrderSuccessId(order.id)
    setLoading(false)
  }

  if (orderSuccessId) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm space-y-4">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Pedido Confirmado!
          </h1>
          <p className="text-sm text-slate-500">
            Seu pagamento via{' '}
            <strong>{paymentMethod === 'pix' ? 'Pix' : 'Cartão'}</strong> foi
            aprovado e os vendedores já foram notificados para preparar o envio.
          </p>
          <div className="rounded-lg bg-slate-50 p-3 text-xs font-mono text-slate-600">
            Código do Pedido: {orderSuccessId.slice(0, 8).toUpperCase()}
          </div>
          <div className="pt-4 flex flex-col gap-2 sm:flex-row justify-center">
            <button
              type="button"
              onClick={() => router.push('/orders')}
              className="rounded-xl bg-orange-600 px-6 py-3 text-sm font-bold text-white hover:bg-orange-700"
            >
              Acompanhar Meus Pedidos
            </button>
            <button
              type="button"
              onClick={() => router.push('/')}
              className="rounded-xl border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Continuar Comprando
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold text-slate-900">
        Finalizar Compra
      </h1>

      {error && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      <form
        onSubmit={handleFinishOrder}
        className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start"
      >
        {/* Coluna Esquerda: Endereço e Pagamento (7 colunas) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Endereço */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-2 text-base font-bold text-slate-900">
              <MapPin className="h-5 w-5 text-orange-600" />
              <h2>Endereço de Entrega</h2>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  CEP *
                </label>
                <input
                  type="text"
                  required
                  value={cep}
                  onChange={(e) => setCep(e.target.value)}
                  placeholder="37511-000"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Rua / Avenida *
                </label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="Ex: Rua das Flores"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Número *
                </label>
                <input
                  type="text"
                  required
                  value={number}
                  onChange={(e) => setNumber(e.target.value)}
                  placeholder="123"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Bairro *
                </label>
                <input
                  type="text"
                  required
                  value={neighborhood}
                  onChange={(e) => setNeighborhood(e.target.value)}
                  placeholder="Centro"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700">
                  Cidade *
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Ex: Itajubá"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700">
                  Estado (UF) *
                </label>
                <input
                  type="text"
                  required
                  maxLength={2}
                  value={state}
                  onChange={(e) => setState(e.target.value.toUpperCase())}
                  placeholder="MG"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
                />
              </div>
            </div>
          </div>

          {/* Método de Pagamento */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
            <h2 className="text-base font-bold text-slate-900">
              Forma de Pagamento
            </h2>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setPaymentMethod('pix')}
                className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                  paymentMethod === 'pix'
                    ? 'border-orange-600 bg-orange-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <QrCode className="h-6 w-6 text-emerald-600 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-900">Pix</p>
                  <p className="text-xs text-slate-500">Aprovação imediata</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('credit_card')}
                className={`flex items-center gap-3 rounded-xl border-2 p-4 text-left transition ${
                  paymentMethod === 'credit_card'
                    ? 'border-orange-600 bg-orange-50/50'
                    : 'border-slate-200 hover:border-slate-300'
                }`}
              >
                <CreditCard className="h-6 w-6 text-orange-600 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-900">
                    Cartão de Crédito
                  </p>
                  <p className="text-xs text-slate-500">Até 12x sem juros</p>
                </div>
              </button>
            </div>
          </div>
        </div>

        {/* Coluna Direita: Resumo Final (5 colunas) */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <h2 className="text-base font-bold text-slate-900">
            Resumo da Compra
          </h2>

          <div className="divide-y divide-slate-100 text-sm">
            {storeCalculations.map((sc) => (
              <div key={sc.storeId} className="py-3 space-y-1">
                <p className="font-semibold text-slate-800">{sc.storeName}</p>
                <div className="flex justify-between text-xs text-slate-500">
                  <span>{sc.items.length} item(ns)</span>
                  <span>
                    Frete:{' '}
                    {sc.shippingCost === 0
                      ? 'Grátis'
                      : `R$ ${sc.shippingCost.toFixed(2).replace('.', ',')}`}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 pt-4 space-y-2 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>R$ {subtotal.toFixed(2).replace('.', ',')}</span>
            </div>
            <div className="flex justify-between text-slate-600">
              <span>Frete Total</span>
              <span>
                {totalShipping === 0
                  ? 'Grátis'
                  : `R$ ${totalShipping.toFixed(2).replace('.', ',')}`}
              </span>
            </div>
            <div className="flex items-baseline justify-between pt-2">
              <span className="text-base font-bold text-slate-900">
                Total a Pagar
              </span>
              <span className="text-2xl font-extrabold text-orange-600">
                R$ {grandTotal.toFixed(2).replace('.', ',')}
              </span>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading || items.length === 0}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-orange-600 py-3.5 text-sm font-bold text-white shadow-sm hover:bg-orange-700 disabled:opacity-60 transition"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Confirmar Pedido
          </button>

          <p className="flex items-center justify-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            Pagamento protegido pela Garantia Good Savings
          </p>
        </div>
      </form>
    </div>
  )
}