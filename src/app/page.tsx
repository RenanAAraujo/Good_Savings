import Link from 'next/link'
import { createClient } from '@/utils/supabase/server'
import ProductCard, { ProductCardData } from '@/components/ProductCard'
import FlashCountdown from '@/components/FlashCountdown'
import {
  Zap,
  ShieldCheck,
  Truck,
  CreditCard,
  Sparkles,
  ArrowRight,
  Tag,
} from 'lucide-react'

export default async function HomePage() {
  const supabase = await createClient()

  const [{ data: categories }, { data: flashDeals }, { data: products }] =
    await Promise.all([
      supabase.from('categories').select('id, name, slug').order('name'),
      supabase
        .from('products')
        .select(
          'id, title, slug, base_price, discount_price, free_shipping, is_flash_deal, sold_count, rating, images, stores(name)'
        )
        .eq('active', true)
        .eq('is_flash_deal', true)
        .limit(5),
      supabase
        .from('products')
        .select(
          'id, title, slug, base_price, discount_price, free_shipping, is_flash_deal, sold_count, rating, images, stores(name)'
        )
        .eq('active', true)
        .order('created_at', { ascending: false })
        .limit(20),
    ])

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-8">
      {/* Banner Principal */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 p-6 sm:p-10 text-white shadow-md">
        <div className="relative z-10 max-w-xl space-y-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" /> Festival de Economia Good Savings
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
            As melhores ofertas direto das lojas para você.
          </h1>
          <p className="text-sm sm:text-base text-orange-50">
            Compare preços, aproveite frete grátis e compre com segurança de vendedores verificados.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              href="/search"
              className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-orange-600 shadow hover:bg-orange-50 transition"
            >
              Explorar Ofertas <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/seller/onboarding"
              className="inline-flex items-center gap-2 rounded-lg border border-white/40 bg-orange-700/30 px-5 py-2.5 text-sm font-semibold text-white hover:bg-orange-700/50 transition"
            >
              Vender no Good Savings
            </Link>
          </div>
        </div>
      </section>

      {/* Selos de Confiança */}
      <section className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:grid-cols-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-100 text-orange-600">
            <Truck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">Frete Grátis Disponível</p>
            <p className="text-xs text-slate-500">Em milhares de produtos selecionados</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">Compra Garantida</p>
            <p className="text-xs text-slate-500">Receba o que pediu ou seu dinheiro de volta</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-600">
            <CreditCard className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800">Pix ou Cartão</p>
            <p className="text-xs text-slate-500">Aprovação imediata no checkout</p>
          </div>
        </div>
      </section>

      {/* Categorias */}
      {categories && categories.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-base font-bold uppercase tracking-wide text-slate-700">
            Categorias
          </h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-6">
            {categories.map((cat) => (
              <Link
                key={cat.id}
                href={`/search?category=${cat.slug}`}
                className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-100 bg-slate-50 p-4 text-center transition hover:border-orange-300 hover:bg-orange-50/50"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-orange-600 shadow-sm">
                  <Tag className="h-5 w-5" />
                </div>
                <span className="text-xs font-semibold text-slate-700">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Ofertas Relâmpago */}
      {flashDeals && flashDeals.length > 0 && (
        <section className="rounded-xl border border-orange-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1.5 text-lg font-extrabold uppercase tracking-tight text-orange-600">
                <Zap className="h-5 w-5 fill-orange-600" />
                Ofertas Relâmpago
              </div>
              <FlashCountdown />
            </div>
            <Link
              href="/search?flash=true"
              className="text-xs font-semibold text-orange-600 hover:underline"
            >
              Ver todas &gt;
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5">
            {(flashDeals as unknown as ProductCardData[]).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </section>
      )}

      {/* Descobertas do Dia */}
      <section>
        <div className="mb-4 rounded-xl border-b-2 border-orange-500 bg-white px-5 py-3 shadow-sm">
          <h2 className="text-center text-base font-extrabold uppercase tracking-wider text-orange-600">
            Descobertas do Dia
          </h2>
        </div>

        {!products || products.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-12 text-center">
            <p className="text-sm text-slate-500">
              Ainda não há produtos publicados. Acesse a{' '}
              <Link
                href="/seller/dashboard"
                className="font-semibold text-orange-600 hover:underline"
              >
                Central do Vendedor
              </Link>{' '}
              para cadastrar o primeiro item!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
            {(products as unknown as ProductCardData[]).map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </div>
  )
}