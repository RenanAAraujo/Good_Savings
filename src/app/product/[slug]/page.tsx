import { notFound } from 'next/navigation'
import { createClient } from '@/utils/supabase/server'
import ProductDetailClient from '@/components/ProductDetailClient'
import ProductReviews from '@/components/ProductReviews'

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const supabase = await createClient()

  const { data: product } = await supabase
    .from('products')
    .select(`
      id,
      title,
      slug,
      description,
      base_price,
      discount_price,
      free_shipping,
      is_flash_deal,
      sold_count,
      rating,
      images,
      stores ( id, name, slug, logo_url, rating ),
      product_variants ( id, name, price_override, stock_quantity )
    `)
    .eq('slug', slug)
    .eq('active', true)
    .single()

  if (!product) {
    notFound()
  }

  const { data: reviews } = await supabase
    .from('reviews')
    .select(`
      id,
      rating,
      comment,
      created_at,
      profiles ( full_name )
    `)
    .eq('product_id', product.id)
    .order('created_at', { ascending: false })

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 space-y-6">
      <ProductDetailClient product={product as never} />
      <ProductReviews
        productId={product.id}
        initialReviews={(reviews as never) || []}
      />
    </div>
  )
}