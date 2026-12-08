import Link from 'next/link'
import Image from 'next/image'
import { redirect } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import {
  Plus,
  Package,
  Store,
  Star,
  TrendingUp,
  Tag,
  Truck,
  Zap,
} from 'lucide-react'

export default async function SellerDashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('owner_id', user.id)
    .single()

  if (!store) redirect('/seller/onboarding')

  const { data: products } = await supabase
    .from('products')
    .select(`
      id,
      title,
      base_price,
      discount_price,
      free_shipping,
      is_flash_deal,
      sold_count,
      images,
      active,
      categories ( name ),
      product_variants ( stock_quantity )
    `)
    .eq('store_id', store.id)
    .order('created_at', { ascending: false })

  const totalProducts = products?.length || 0
  const totalSold =
    products?.reduce((acc, p) => acc + (p.sold_count || 0), 0) || 0

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      {/* Cabeçalho da Loja */}
      <div className="mb-8 flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div className="flex items-center gap-4">
          <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-orange-50 text-orange-600">
            {store.logo_url ? (
              <Image
                src={store.logo_url}
                alt={store.name}
                fill
                className="object-cover"
              />
            ) : (
              <Store className="h-8 w-8" />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900">{store.name}</h1>
              <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                Loja Oficial
              </span>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              {store.description || 'Gerencie seu catálogo e acompanhe suas vendas.'}
            </p>
          </div>
        </div>

        <Link
          href="/seller/products/new"
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-orange-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-orange-700 transition"
        >
          <Plus className="h-4 w-4" />
          Novo Produto
        </Link>
        <Link href="/seller/orders"></Link>
      </div>

      {/* Cards de Métricas */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Produtos Cadastrados</span>
            <Package className="h-5 w-5 text-orange-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{totalProducts}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Unidades Vendidas</span>
            <TrendingUp className="h-5 w-5 text-emerald-500" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">{totalSold}</p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-sm font-medium">Avaliação da Loja</span>
            <Star className="h-5 w-5 text-amber-400 fill-amber-400" />
          </div>
          <p className="mt-2 text-3xl font-bold text-slate-900">
            {Number(store.rating).toFixed(1)} <span className="text-sm font-normal text-slate-400">/ 5.0</span>
          </p>
        </div>
      </div>

      {/* Lista de Produtos */}
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-900">Meus Produtos</h2>
          <span className="text-xs text-slate-500">{totalProducts} itens</span>
        </div>

        {!products || products.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
            <Package className="h-12 w-12 text-slate-300 mb-3" />
            <h3 className="text-base font-semibold text-slate-800">
              Nenhum produto anunciado ainda
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              Adicione seu primeiro item com fotos, preço promocional e variações de estoque.
            </p>
            <Link
              href="/seller/products/new"
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700"
            >
              <Plus className="h-4 w-4" />
              Cadastrar Primeiro Produto
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3">Produto</th>
                  <th className="px-6 py-3">Categoria</th>
                  <th className="px-6 py-3">Preço</th>
                  <th className="px-6 py-3">Estoque Total</th>
                  <th className="px-6 py-3">Destaques</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {products.map((product) => {
                  const totalStock =
                    product.product_variants?.reduce(
                      (sum: number, v: { stock_quantity: number }) =>
                        sum + v.stock_quantity,
                      0
                    ) || 0

                  return (
                    <tr key={product.id} className="hover:bg-slate-50/70">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                            {product.images?.[0] ? (
                              <Image
                                src={product.images[0]}
                                alt={product.title}
                                fill
                                className="object-cover"
                              />
                            ) : (
                              <Tag className="m-auto h-5 w-5 text-slate-400" />
                            )}
                          </div>
                          <div>
                            <p className="font-semibold text-slate-900 line-clamp-1">
                              {product.title}
                            </p>
                            <p className="text-xs text-slate-400">
                              {product.sold_count} vendidos
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-600">
                        {(product.categories as { name?: string } | null)?.name || 'Geral'}
                      </td>
                      <td className="px-6 py-4">
                        {product.discount_price ? (
                          <div>
                            <span className="font-bold text-orange-600">
                              R$ {Number(product.discount_price).toFixed(2)}
                            </span>
                            <span className="ml-1.5 text-xs text-slate-400 line-through">
                              R$ {Number(product.base_price).toFixed(2)}
                            </span>
                          </div>
                        ) : (
                          <span className="font-semibold text-slate-900">
                            R$ {Number(product.base_price).toFixed(2)}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            totalStock > 0
                              ? 'bg-slate-100 text-slate-700'
                              : 'bg-red-100 text-red-700'
                          }`}
                        >
                          {totalStock} un.
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-wrap gap-1.5">
                          {product.free_shipping && (
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 border border-emerald-200">
                              <Truck className="h-3 w-3" /> Frete Grátis
                            </span>
                          )}
                          {product.is_flash_deal && (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 border border-amber-200">
                              <Zap className="h-3 w-3" /> Relâmpago
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}