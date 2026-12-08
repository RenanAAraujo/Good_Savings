import Link from 'next/link'
import Image from 'next/image'
import { Star, Truck, Zap, Tag } from 'lucide-react'

export interface ProductCardData {
  id: string
  title: string
  slug: string
  base_price: number
  discount_price: number | null
  free_shipping: boolean
  is_flash_deal: boolean
  sold_count: number
  rating: number
  images: string[]
  stores?: { name: string } | null
}

export default function ProductCard({ product }: { product: ProductCardData }) {
  const hasDiscount =
    product.discount_price !== null &&
    Number(product.discount_price) < Number(product.base_price)

  const discountPercent = hasDiscount
    ? Math.round(
        ((Number(product.base_price) - Number(product.discount_price)) /
          Number(product.base_price)) *
          100
      )
    : 0

  const finalPrice = hasDiscount
    ? Number(product.discount_price)
    : Number(product.base_price)

  return (
    <Link
      href={`/product/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-orange-300 hover:shadow-md"
    >
      {/* Imagem */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-100">
        {product.images?.[0] ? (
          <Image
            src={product.images[0]}
            alt={product.title}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 20vw"
            className="object-cover transition duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-slate-300">
            <Tag className="h-10 w-10" />
          </div>
        )}

        {/* Selos Superiores */}
        <div className="absolute left-2 top-2 flex flex-col gap-1">
          {product.is_flash_deal && (
            <span className="inline-flex items-center gap-0.5 rounded bg-amber-500 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white shadow-sm">
              <Zap className="h-3 w-3 fill-white" /> Oferta
            </span>
          )}
          {product.free_shipping && (
            <span className="inline-flex items-center gap-0.5 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white shadow-sm">
              <Truck className="h-3 w-3" /> Frete Grátis
            </span>
          )}
        </div>

        {/* Badge de Desconto */}
        {hasDiscount && (
          <span className="absolute right-0 top-0 rounded-bl-lg bg-orange-600 px-2 py-1 text-xs font-extrabold text-white">
            -{discountPercent}%
          </span>
        )}
      </div>

      {/* Informações */}
      <div className="flex flex-1 flex-col justify-between p-3">
        <div>
          <h3 className="line-clamp-2 text-xs sm:text-sm font-medium text-slate-800 group-hover:text-orange-600 transition">
            {product.title}
          </h3>
        </div>

        <div className="mt-3">
          {/* Preço */}
          <div className="flex items-baseline gap-1.5">
            <span className="text-base sm:text-lg font-extrabold text-orange-600">
              R$ {finalPrice.toFixed(2).replace('.', ',')}
            </span>
            {hasDiscount && (
              <span className="text-xs text-slate-400 line-through">
                R$ {Number(product.base_price).toFixed(2).replace('.', ',')}
              </span>
            )}
          </div>

          {/* Avaliação e Vendidos */}
          <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-500">
            <div className="flex items-center gap-1">
              <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
              <span>
                {Number(product.rating) > 0
                  ? Number(product.rating).toFixed(1)
                  : 'Novo'}
              </span>
            </div>
            <span>{product.sold_count} vendidos</span>
          </div>

          {product.stores?.name && (
            <p className="mt-1 truncate text-[10px] text-slate-400">
              {product.stores.name}
            </p>
          )}
        </div>
      </div>
    </Link>
  )
}