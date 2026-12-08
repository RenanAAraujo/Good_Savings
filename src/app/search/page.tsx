import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import ProductCard, { ProductCardData } from '@/components/ProductCard'
import { SearchX } from 'lucide-react'

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string
    category?: string
    freeShipping?: string
    flash?: string
  }>
}) {
  const params = await searchParams
  const supabase = await createClient()

  const { data: categories } = await supabase
    .from('categories')
    .select('id, name, slug')
    .order('name')

  let query = supabase
    .from('products')
    .select(
      'id, title, slug, base_price, discount_price, free_shipping, is_flash_deal, sold_count, rating, images, stores(name), categories!inner(slug)'
    )
    .eq('active', true)

  if (params.q) {
    query = query.ilike('title', `%${params.q}%`)
  }
  if (params.category) {
    query = query.eq('categories.slug', params.category)
  }
  if (params.freeShipping === 'true') {
    query = query.eq('free_shipping', true)
  }
  if (params.flash === 'true') {
    query = query.eq('is_flash_deal', true)
  }

  const { data: products } = await query.order('created_at', {
    ascending: false,
  })

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="grid grid-cols-1 gap-8 md:grid-cols-12 items-start">
        {/* Sidebar de Filtros (3 colunas) */}
        <aside className="md:col-span-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold uppercase text-slate-800">
              Filtros
            </h2>
            <Link
              href="/search"
              className="text-xs font-medium text-orange-600 hover:underline"
            >
              Limpar
            </Link>
          </div>

          <div>
            <h3 className="mb-2 text-xs font-semibold uppercase text-slate-500">
              Categorias
            </h3>
            <ul className="space-y-1.5 text-sm">
              {categories?.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/search?category=${cat.slug}${
                      params.q ? `&q=${encodeURIComponent(params.q)}` : ''
                    }`}
                    className={`block rounded-lg px-2.5 py-1.5 transition ${
                      params.category === cat.slug
                        ? 'bg-orange-50 font-bold text-orange-600'
                        : 'text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-slate-100 pt-4 space-y-2">
            <h3 className="text-xs font-semibold uppercase text-slate-500">
              Destaques
            </h3>
            <Link
              href={`/search?freeShipping=true${
                params.q ? `&q=${encodeURIComponent(params.q)}` : ''
              }`}
              className={`block rounded-lg px-2.5 py-1.5 text-sm ${
                params.freeShipping === 'true'
                  ? 'bg-emerald-50 font-bold text-emerald-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Apenas Frete Grátis
            </Link>
            <Link
              href={`/search?flash=true${
                params.q ? `&q=${encodeURIComponent(params.q)}` : ''
              }`}
              className={`block rounded-lg px-2.5 py-1.5 text-sm ${
                params.flash === 'true'
                  ? 'bg-amber-50 font-bold text-amber-700'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
            >
              Ofertas Relâmpago
            </Link>
          </div>
        </aside>

        {/* Resultados (9 colunas) */}
        <div className="md:col-span-9">
          <div className="mb-4 flex items-center justify-between">
            <h1 className="text-lg font-bold text-slate-900">
              {params.q
                ? `Resultados para "${params.q}"`
                : 'Todos os Produtos'}
            </h1>
            <span className="text-xs text-slate-500">
              {products?.length || 0} produto(s) encontrado(s)
            </span>
          </div>

          {!products || products.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-16 text-center">
              <SearchX className="mx-auto mb-3 h-12 w-12 text-slate-300" />
              <p className="text-base font-semibold text-slate-800">
                Nenhum produto encontrado
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Tente buscar por outro termo ou remover os filtros aplicados.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {(products as unknown as ProductCardData[]).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}