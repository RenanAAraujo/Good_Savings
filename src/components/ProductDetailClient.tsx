'use client'

import { useState } from 'react'
import Image from 'next/image'
import { useRouter } from 'next/navigation'
import { useCart } from '@/context/CartContext'
import {
  ShoppingCart,
  Zap,
  Truck,
  ShieldCheck,
  Store,
  Star,
  Check,
  Minus,
  Plus,
  Tag,
} from 'lucide-react'

interface Variant {
  id: string
  name: string
  price_override: number | null
  stock_quantity: number
}

interface ProductProps {
  id: string
  title: string
  slug: string
  description: string | null
  base_price: number
  discount_price: number | null
  free_shipping: boolean
  is_flash_deal: boolean
  sold_count: number
  rating: number
  images: string[]
  stores: {
    id: string
    name: string
    slug: string
    logo_url: string | null
    rating: number
  }
  product_variants: Variant[]
}

export default function ProductDetailClient({
  product,
}: {
  product: ProductProps
}) {
  const router = useRouter()
  const { addItem } = useCart()

  const [selectedImage, setSelectedImage] = useState(0)
  const [selectedVariant, setSelectedVariant] = useState<Variant>(
    product.product_variants[0] || {
      id: product.id,
      name: 'Padrão',
      price_override: null,
      stock_quantity: 1,
    }
  )
  const [quantity, setQuantity] = useState(1)
  const [cep, setCep] = useState('')
  const [shippingResult, setShippingResult] = useState<{
    price: number
    days: string
  } | null>(null)
  const [addedFeedback, setAddedFeedback] = useState(false)

  // Cálculo de preço considerando variante e desconto
  const baseUnit = selectedVariant.price_override
    ? Number(selectedVariant.price_override)
    : Number(product.base_price)

  const hasDiscount =
    !selectedVariant.price_override &&
    product.discount_price !== null &&
    Number(product.discount_price) < Number(product.base_price)

  const currentPrice = hasDiscount ? Number(product.discount_price) : baseUnit

  const discountPercent = hasDiscount
    ? Math.round(((baseUnit - currentPrice) / baseUnit) * 100)
    : 0

  function handleCalculateShipping(e: React.FormEvent) {
    e.preventDefault()
    const cleanCep = cep.replace(/\D/g, '')
    if (cleanCep.length !== 8) return

    if (product.free_shipping) {
      setShippingResult({ price: 0, days: '3 a 6 dias úteis' })
      return
    }

    // Simulação determinística baseada nos dígitos do CEP
    const regionDigit = parseInt(cleanCep[0], 10)
    const simulatedCost = 12.9 + regionDigit * 1.8
    const simulatedDays = regionDigit <= 3 ? '2 a 4 dias úteis' : '5 a 9 dias úteis'
    setShippingResult({ price: simulatedCost, days: simulatedDays })
  }

  function handleAddToCart(redirectToCart = false) {
    if (selectedVariant.stock_quantity <= 0) return

    addItem({
      productId: product.id,
      variantId: selectedVariant.id,
      title: product.title,
      variantName: selectedVariant.name,
      slug: product.slug,
      price: currentPrice,
      image: product.images?.[0] || null,
      quantity,
      maxStock: selectedVariant.stock_quantity,
      freeShipping: product.free_shipping,
      storeId: product.stores.id,
      storeName: product.stores.name,
    })

    if (redirectToCart) {
      router.push('/cart')
    } else {
      setAddedFeedback(true)
      setTimeout(() => setAddedFeedback(false), 2000)
    }
  }

  return (
    <div className="space-y-6">
      {/* Bloco Principal: Galeria + Compra */}
      <div className="grid grid-cols-1 gap-8 rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 shadow-sm lg:grid-cols-12">
        {/* Galeria de Imagens (5 colunas) */}
        <div className="lg:col-span-5 space-y-3">
          <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
            {product.images?.[selectedImage] ? (
              <Image
                src={product.images[selectedImage]}
                alt={product.title}
                fill
                priority
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-slate-300">
                <Tag className="h-16 w-16" />
              </div>
            )}
          </div>

          {product.images && product.images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSelectedImage(idx)}
                  className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition ${
                    selectedImage === idx
                      ? 'border-orange-600'
                      : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <Image src={img} alt="" fill className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Detalhes e Ações (7 colunas) */}
        <div className="lg:col-span-7 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            {/* Badges */}
            <div className="flex flex-wrap items-center gap-2">
              {product.is_flash_deal && (
                <span className="inline-flex items-center gap-1 rounded bg-amber-500 px-2 py-0.5 text-xs font-bold uppercase text-white">
                  <Zap className="h-3.5 w-3.5 fill-white" /> Oferta Relâmpago
                </span>
              )}
              {product.free_shipping && (
                <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-xs font-bold uppercase text-white">
                  <Truck className="h-3.5 w-3.5" /> Frete Grátis
                </span>
              )}
            </div>

            <h1 className="text-xl sm:text-2xl font-bold text-slate-900 leading-snug">
              {product.title}
            </h1>

            {/* Avaliações e Vendidos */}
            <div className="flex items-center gap-4 text-sm text-slate-500">
              <div className="flex items-center gap-1 text-amber-500 font-semibold">
                <span>
                  {Number(product.rating) > 0
                    ? Number(product.rating).toFixed(1)
                    : '5.0'}
                </span>
                <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
              </div>
              <span>|</span>
              <span>{product.sold_count} vendidos</span>
            </div>

            {/* Caixa de Preço */}
            <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-extrabold text-orange-600">
                  R$ {currentPrice.toFixed(2).replace('.', ',')}
                </span>
                {hasDiscount && (
                  <>
                    <span className="text-sm text-slate-400 line-through">
                      R$ {baseUnit.toFixed(2).replace('.', ',')}
                    </span>
                    <span className="rounded bg-orange-100 px-2 py-0.5 text-xs font-bold text-orange-700">
                      -{discountPercent}% OFF
                    </span>
                  </>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Em até 12x de R$ {(currentPrice / 12).toFixed(2).replace('.', ',')} ou à vista no Pix
              </p>
            </div>

            {/* Seletor de Variantes */}
            {product.product_variants.length > 0 && (
              <div>
                <span className="block text-sm font-medium text-slate-700 mb-2">
                  Opção / Variação:
                </span>
                <div className="flex flex-wrap gap-2">
                  {product.product_variants.map((variant) => {
                    const isSelected = selectedVariant.id === variant.id
                    const outOfStock = variant.stock_quantity <= 0

                    return (
                      <button
                        key={variant.id}
                        type="button"
                        disabled={outOfStock}
                        onClick={() => {
                          setSelectedVariant(variant)
                          setQuantity(1)
                        }}
                        className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                          isSelected
                            ? 'border-orange-600 bg-orange-50 text-orange-700 font-semibold'
                            : outOfStock
                            ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed line-through'
                            : 'border-slate-300 bg-white text-slate-700 hover:border-orange-400'
                        }`}
                      >
                        {variant.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
            

            {/* Quantidade */}
            <div className="flex items-center gap-4 pt-1">
              <span className="text-sm font-medium text-slate-700">
                Quantidade:
              </span>
              <div className="flex items-center rounded-lg border border-slate-300 bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-2 text-slate-600 hover:bg-slate-100"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-10 text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      Math.min(selectedVariant.stock_quantity, q + 1)
                    )
                  }
                  className="p-2 text-slate-600 hover:bg-slate-100"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
              <span className="text-xs text-slate-500">
                {selectedVariant.stock_quantity} peças disponíveis
              </span>
            </div>

            {/* Simulador de Frete */}
            <div className="border-t border-slate-100 pt-4">
              <form
                onSubmit={handleCalculateShipping}
                className="flex flex-wrap items-center gap-2"
              >
                <Truck className="h-4 w-4 text-slate-500" />
                <span className="text-xs font-medium text-slate-700">
                  Calcular frete:
                </span>
                <input
                  type="text"
                  maxLength={9}
                  value={cep}
                  onChange={(e) => setCep(e.target.value)}
                  placeholder="00000-000"
                  className="w-32 rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-orange-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                >
                  Calcular
                </button>
              </form>

              {shippingResult && (
                <div className="mt-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-800 border border-emerald-200">
                  Entrega estimada em <strong>{shippingResult.days}</strong>:{' '}
                  <strong>
                    {shippingResult.price === 0
                      ? 'GRÁTIS'
                      : `R$ ${shippingResult.price.toFixed(2).replace('.', ',')}`}
                  </strong>
                </div>
              )}
            </div>
          </div>

          {/* Botões de Ação */}
          <div className="flex flex-col gap-3 pt-2 sm:flex-row">
            <button
              type="button"
              disabled={selectedVariant.stock_quantity <= 0}
              onClick={() => handleAddToCart(false)}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-orange-600 bg-orange-50 py-3 text-sm font-bold text-orange-600 hover:bg-orange-100 disabled:opacity-50 transition"
            >
              {addedFeedback ? (
                <>
                  <Check className="h-5 w-5" /> Adicionado ao Carrinho!
                </>
              ) : (
                <>
                  <ShoppingCart className="h-5 w-5" /> Adicionar ao Carrinho
                </>
              )}
            </button>

            <button
              type="button"
              disabled={selectedVariant.stock_quantity <= 0}
              onClick={() => handleAddToCart(true)}
              className="flex flex-1 items-center justify-center rounded-xl bg-orange-600 py-3 text-sm font-bold text-white shadow-sm hover:bg-orange-700 disabled:opacity-50 transition"
            >
              Comprar Agora
            </button>
          </div>
        </div>
      </div>

      {/* Card da Loja Vendedora */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-full border border-slate-200 bg-orange-50 text-orange-600">
            {product.stores.logo_url ? (
              <Image
                src={product.stores.logo_url}
                alt={product.stores.name}
                fill
                className="object-cover"
              />
            ) : (
              <Store className="h-6 w-6" />
            )}
          </div>
          <div>
            <p className="font-bold text-slate-900">{product.stores.name}</p>
            <div className="mt-0.5 flex items-center gap-2 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                {Number(product.stores.rating).toFixed(1)}
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-emerald-600">
                <ShieldCheck className="h-3.5 w-3.5" /> Vendedor Verificado
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Descrição do Produto */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="mb-4 border-b border-slate-100 pb-3 text-base font-bold uppercase text-slate-800">
          Descrição do Produto
        </h2>
        <p className="whitespace-pre-line text-sm leading-relaxed text-slate-600">
          {product.description || 'Nenhuma descrição adicional informada.'}
        </p>
      </div>
    </div>

    
  )

  
}

