import Link from 'next/link'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import SellerOrderCard from '@/components/SellerOrderCard'
import { ArrowLeft, PackageCheck } from 'lucide-react'

export default async function SellerOrdersPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: store } = await supabase
    .from('stores')
    .select('id, name')
    .eq('owner_id', user.id)
    .single()

  if (!store) redirect('/seller/onboarding')

  const { data: storeOrders } = await supabase
    .from('store_orders')
    .select(`
      id,
      subtotal,
      shipping_cost,
      status,
      tracking_code,
      orders ( created_at, shipping_address ),
      order_items (
        id,
        quantity,
        unit_price,
        products ( title ),
        product_variants ( name )
      )
    `)
    .eq('store_id', store.id)
    .order('updated_at', { ascending: false })

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link
        href="/seller/dashboard"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-orange-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para o Painel
      </Link>

      <h1 className="mb-6 text-2xl font-bold text-slate-900">
        Pedidos Recebidos — {store.name}
      </h1>

      {!storeOrders || storeOrders.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center">
          <PackageCheck className="mx-auto mb-3 h-12 w-12 text-slate-300" />
          <p className="text-base font-semibold text-slate-800">
            Nenhuma venda registrada ainda
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Assim que um cliente finalizar uma compra da sua loja, o pedido aparecerá aqui.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {storeOrders.map((order) => (
            <SellerOrderCard key={order.id} order={order as never} />
          ))}
        </div>
      )}
    </div>
  )
}