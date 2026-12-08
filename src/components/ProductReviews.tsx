'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Star, User, Loader2 } from 'lucide-react'

interface ReviewItem {
  id: string
  rating: number
  comment: string | null
  created_at: string
  profiles: { full_name: string | null } | null
}

export default function ProductReviews({
  productId,
  initialReviews,
}: {
  productId: string
  initialReviews: ReviewItem[]
}) {
  const router = useRouter()
  const supabase = createClient()

  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function handleAddReview(e: React.FormEvent) {
    e.preventDefault()
    setSubmitting(true)
    setError(null)

    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      setError('Faça login para avaliar este produto.')
      setSubmitting(false)
      return
    }

    const { error: insertError } = await supabase.from('reviews').insert({
      product_id: productId,
      buyer_id: user.id,
      rating,
      comment: comment.trim() || null,
    })

    if (insertError) {
      setError('Não foi possível enviar sua avaliação.')
      setSubmitting(false)
      return
    }

    // Atualiza média de avaliação do produto
    const allRatings = [...initialReviews.map((r) => r.rating), rating]
    const avg =
      allRatings.reduce((sum, val) => sum + val, 0) / allRatings.length

    await supabase
      .from('products')
      .update({ rating: Number(avg.toFixed(2)) })
      .eq('id', productId)

    setComment('')
    setSubmitting(false)
    router.refresh()
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-6">
      <h2 className="border-b border-slate-100 pb-3 text-base font-bold uppercase text-slate-800">
        Avaliações dos Clientes ({initialReviews.length})
      </h2>

      {/* Formulário de Nova Avaliação */}
      <form
        onSubmit={handleAddReview}
        className="rounded-xl bg-slate-50 p-4 border border-slate-200/70 space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-sm font-semibold text-slate-700">
            Deixe sua avaliação:
          </span>
          <div className="flex items-center gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                className="p-0.5 focus:outline-none"
              >
                <Star
                  className={`h-5 w-5 ${
                    star <= rating
                      ? 'fill-amber-400 text-amber-400'
                      : 'text-slate-300'
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <textarea
          rows={2}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Conte o que achou da qualidade, entrega e embalagem..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
        />

        {error && <p className="text-xs text-red-600">{error}</p>}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-4 py-2 text-xs font-bold text-white hover:bg-orange-700 disabled:opacity-60"
          >
            {submitting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
            Publicar Avaliação
          </button>
        </div>
      </form>

      {/* Lista de Avaliações */}
      {initialReviews.length === 0 ? (
        <p className="text-sm text-slate-500">
          Este produto ainda não possui avaliações. Seja o primeiro a opinar!
        </p>
      ) : (
        <div className="divide-y divide-slate-100">
          {initialReviews.map((review) => (
            <div key={review.id} className="py-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200 text-slate-600">
                    <User className="h-4 w-4" />
                  </div>
                  <span className="text-xs font-bold text-slate-800">
                    {review.profiles?.full_name || 'Comprador Good Savings'}
                  </span>
                </div>
                <span className="text-[11px] text-slate-400">
                  {new Date(review.created_at).toLocaleDateString('pt-BR')}
                </span>
              </div>

              <div className="flex items-center gap-0.5 pl-9">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    className={`h-3.5 w-3.5 ${
                      s <= review.rating
                        ? 'fill-amber-400 text-amber-400'
                        : 'text-slate-200'
                    }`}
                  />
                ))}
              </div>

              {review.comment && (
                <p className="pl-9 text-sm text-slate-600">{review.comment}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}