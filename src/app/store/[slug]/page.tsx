import { notFound } from 'next/navigation'
import Image from 'next/image'
import { createClient } from '@/utils/supabase/server'
import ProductCard, { ProductCardData } from '@/components/ProductCard'
import { Store, Star, ShieldCheck, Package } from 'lucide-react'

export default async function StorePublicPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: store } = await supabase
    .from('stores')
    .select('*')
    .eq('slug', slug)
    .single()

  if (!store) notFound()

  const { data: products } = await supabase
    .from('products')
    .select(
      'id, title, slug, base_price, discount_price, free_shipping, is_flash_deal, sold_count, rating, images'
    )
    .eq('store_id', store.id)
    .eq('active', true)
    .order('created_at', { ascending: false })

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 space-y-8">
      {/* Cabeçalho da Loja */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="h-28 bg-gradient-to-r from-orange-600 to-amber-500" />
        <div className="px-6 pb-6">
          <div className="-mt-10 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-4">
              <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border-4 border-white bg-orange-50 text-orange-600 shadow-md">
                {store.logo_url ? (
                  <Image
                    src={store.logo_url}
                    alt={store.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <Store className="h-9 w-9" />
                )}
              </div>
              <div className="pb-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-2xl font-extrabold text-slate-900">
                    {store.name}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" /> Verificada
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-500">
                  {store.description || 'Loja parceira oficial Good Savings.'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 rounded-xl bg-slate-50 px-5 py-3 text-sm border border-slate-100">
              <div>
                <p className="text-xs text-slate-400">Avaliação</p>
                <p className="flex items-center gap-1 font-bold text-slate-800">
                  <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
                  {Number(store.rating).toFixed(1)}
                </p>
              </div>
              <div className="h-8 w-px bg-slate-200" />
              <div>
                <p className="text-xs text-slate-400">Produtos</p>
                <p className="flex items-center gap-1 font-bold text-slate-800">
                  <Package className="h-4 w-4 text-orange-600" />
                  {products?.length || 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Catálogo da Loja */}
      <div>
        <h2 className="mb-4 text-lg font-bold text-slate-900">
          Produtos de {store.name}
        </h2>
        {!products || products.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Esta loja ainda não possui produtos publicados.
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {(products as ProductCardData[]).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}