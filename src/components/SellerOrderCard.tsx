'use client'

import { useState } from 'react'
import { createClient } from '@/utils/supabase/client'
import { Truck, Check, Loader2 } from 'lucide-react'

interface SellerOrderProps {
  order: {
    id: string
    subtotal: number
    shipping_cost: number
    status: string
    tracking_code: string | null
    orders: {
      created_at: string
      shipping_address: Record<string, string>
    }
    order_items: Array<{
      id: string
      quantity: number
      unit_price: number
      products: { title: string } | null
      product_variants: { name: string } | null
    }>
  }
}

export default function SellerOrderCard({ order }: SellerOrderProps) {
  const supabase = createClient()
  const [status, setStatus] = useState(order.status)
  const [trackingCode, setTrackingCode] = useState(order.tracking_code || '')
  const [saving, setSaving] = useState(false)
  const [savedFeedback, setSavedFeedback] = useState(false)

  async function handleUpdateOrder(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    setSavedFeedback(false)

    const { error } = await supabase
      .from('store_orders')
      .update({
        status,
        tracking_code: trackingCode.trim() || null,
        updated_at: new Date().toISOString(),
      })
      .eq('id', order.id)

    setSaving(false)
    if (!error) {
      setSavedFeedback(true)
      setTimeout(() => setSavedFeedback(false), 2500)
    }
  }

  const addr = order.orders?.shipping_address || {}

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div>
          <span className="font-mono text-xs font-bold text-slate-500">
            SUB-PEDIDO #{order.id.slice(0, 8).toUpperCase()}
          </span>
          <p className="text-xs text-slate-400">
            Realizado em{' '}
            {new Date(order.orders.created_at).toLocaleDateString('pt-BR')}
          </p>
        </div>
        <span className="text-base font-extrabold text-orange-600">
          R$ {(Number(order.subtotal) + Number(order.shipping_cost)).toFixed(2).replace('.', ',')}
        </span>
      </div>

      {/* Itens vendidos */}
      <div className="space-y-2 text-sm">
        {order.order_items.map((item) => (
          <div
            key={item.id}
            className="flex justify-between rounded-lg bg-slate-50 px-3 py-2"
          >
            <span>
              <strong>{item.quantity}x</strong> {item.products?.title} (
              {item.product_variants?.name || 'Padrão'})
            </span>
            <span className="font-semibold text-slate-700">
              R$ {(item.quantity * Number(item.unit_price)).toFixed(2).replace('.', ',')}
            </span>
          </div>
        ))}
      </div>

      {/* Endereço de destino */}
      <div className="rounded-lg border border-slate-100 bg-slate-50/70 p-3 text-xs text-slate-600">
        <strong>Enviar para:</strong> {addr.street}, {addr.number} -{' '}
        {addr.neighborhood}, {addr.city}/{addr.state} • CEP: {addr.cep}
      </div>

      {/* Controles do Vendedor */}
      <form
        onSubmit={handleUpdateOrder}
        className="flex flex-col gap-3 pt-2 sm:flex-row sm:items-end"
      >
        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-700">
            Status do Envio
          </label>
          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="processing">Preparando Envio</option>
            <option value="shipped">Em Trânsito (Enviado)</option>
            <option value="delivered">Entregue</option>
            <option value="cancelled">Cancelado</option>
          </select>
        </div>

        <div className="flex-1">
          <label className="block text-xs font-medium text-slate-700">
            Código de Rastreio
          </label>
          <input
            type="text"
            value={trackingCode}
            onChange={(e) => setTrackingCode(e.target.value)}
            placeholder="Ex: BR123456789GS"
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm font-mono"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60 transition"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : savedFeedback ? (
            <>
              <Check className="h-4 w-4 text-emerald-400" /> Atualizado
            </>
          ) : (
            <>
              <Truck className="h-4 w-4" /> Salvar Envio
            </>
          )}
        </button>
      </form>
    </div>
  )
}