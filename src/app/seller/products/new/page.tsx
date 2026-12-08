'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import {
  ArrowLeft,
  Upload,
  Plus,
  Trash2,
  Loader2,
  ImagePlus,
} from 'lucide-react'
import Link from 'next/link'

interface Category {
  id: string
  name: string
}

interface VariantInput {
  name: string
  stock_quantity: number
  price_override: string
}

export default function NewProductPage() {
  const router = useRouter()
  const supabase = createClient()

  const [categories, setCategories] = useState<Category[]>([])
  const [title, setTitle] = useState('')
  const [categoryId, setCategoryId] = useState('')
  const [description, setDescription] = useState('')
  const [basePrice, setBasePrice] = useState('')
  const [discountPrice, setDiscountPrice] = useState('')
  const [freeShipping, setFreeShipping] = useState(false)
  const [isFlashDeal, setIsFlashDeal] = useState(false)

  const [files, setFiles] = useState<File[]>([])
  const [variants, setVariants] = useState<VariantInput[]>([
    { name: 'Padrão', stock_quantity: 10, price_override: '' },
  ])

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    async function loadCategories() {
      const { data } = await supabase
        .from('categories')
        .select('id, name')
        .order('name')
      if (data) {
        setCategories(data)
        if (data.length > 0) setCategoryId(data[0].id)
      }
    }
    loadCategories()
  }, [supabase])

  function addVariant() {
    setVariants([...variants, { name: '', stock_quantity: 1, price_override: '' }])
  }

  function removeVariant(index: number) {
    if (variants.length === 1) return
    setVariants(variants.filter((_, i) => i !== index))
  }

  function updateVariant(
    index: number,
    field: keyof VariantInput,
    value: string | number
  ) {
    const updated = [...variants]
    updated[index] = { ...updated[index], [field]: value }
    setVariants(updated)
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    if (!e.target.files) return
    const selected = Array.from(e.target.files)
    setFiles((prev) => [...prev, ...selected].slice(0, 6)) // Máx 6 fotos
  }

  function removeFile(index: number) {
    setFiles(files.filter((_, i) => i !== index))
  }

  function generateSlug(text: string) {
    return (
      text
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '') +
      '-' +
      Math.floor(1000 + Math.random() * 9000)
    )
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    const { data: store } = await supabase
      .from('stores')
      .select('id')
      .eq('owner_id', user.id)
      .single()

    if (!store) {
      setError('Loja não encontrada.')
      setLoading(false)
      return
    }

    // 1. Upload das imagens para o bucket product-images
    const uploadedUrls: string[] = []
    for (const file of files) {
      const ext = file.name.split('.').pop()
      const filePath = `${store.id}/${Date.now()}-${Math.random()
        .toString(36)
        .substring(2, 7)}.${ext}`

      const { error: uploadError } = await supabase.storage
        .from('product-images')
        .upload(filePath, file)

      if (uploadError) {
        setError(`Erro no upload da imagem ${file.name}: ${uploadError.message}`)
        setLoading(false)
        return
      }

      const { data: urlData } = supabase.storage
        .from('product-images')
        .getPublicUrl(filePath)

      uploadedUrls.push(urlData.publicUrl)
    }

    // 2. Inserir o produto
    const { data: product, error: productError } = await supabase
      .from('products')
      .insert({
        store_id: store.id,
        category_id: categoryId || null,
        title,
        slug: generateSlug(title),
        description,
        base_price: parseFloat(basePrice),
        discount_price: discountPrice ? parseFloat(discountPrice) : null,
        free_shipping: freeShipping,
        is_flash_deal: isFlashDeal,
        images: uploadedUrls,
      })
      .select('id')
      .single()

    if (productError || !product) {
      setError('Erro ao salvar produto: ' + productError?.message)
      setLoading(false)
      return
    }

    // 3. Inserir variantes
    const variantsPayload = variants.map((v) => ({
      product_id: product.id,
      name: v.name.trim() || 'Padrão',
      stock_quantity: Number(v.stock_quantity) || 0,
      price_override: v.price_override ? parseFloat(v.price_override) : null,
    }))

    const { error: variantsError } = await supabase
      .from('product_variants')
      .insert(variantsPayload)

    if (variantsError) {
      setError('Produto criado, mas houve erro nas variantes: ' + variantsError.message)
      setLoading(false)
      return
    }

    router.push('/seller/dashboard')
    router.refresh()
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Link
        href="/seller/dashboard"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-orange-600"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para o Painel
      </Link>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Cadastrar Novo Produto</h1>
        <p className="mt-1 text-sm text-slate-500">
          Preencha os detalhes do anúncio, fotos e variações de estoque.
        </p>

        {error && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-600">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Informações Básicas */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700">
                Título do Produto *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Fone Bluetooth TWS Cancelamento de Ruído Pro"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Categoria
                </label>
                <select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-orange-500 focus:outline-none"
                >
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Preço Original (R$) *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  required
                  value={basePrice}
                  onChange={(e) => setBasePrice(e.target.value)}
                  placeholder="149.90"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">
                  Preço Promocional (R$)
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={discountPrice}
                  onChange={(e) => setDiscountPrice(e.target.value)}
                  placeholder="99.90 (Opcional)"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700">
                Descrição Detalhada *
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Especificações técnicas, conteúdo da embalagem, garantia..."
                className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-orange-500 focus:outline-none"
              />
            </div>

            {/* Opções de Destaque */}
            <div className="flex flex-wrap gap-6 pt-1">
              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={freeShipping}
                  onChange={(e) => setFreeShipping(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                />
                Oferecer Frete Grátis
              </label>

              <label className="flex items-center gap-2 text-sm text-slate-700 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFlashDeal}
                  onChange={(e) => setIsFlashDeal(e.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 text-orange-600 focus:ring-orange-500"
                />
                Incluir nas Ofertas Relâmpago
              </label>
            </div>
          </div>

          {/* Upload de Fotos */}
          <div className="border-t border-slate-200 pt-6">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Fotos do Produto (máx. 6 imagens)
            </label>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {files.map((file, idx) => (
                <div
                  key={idx}
                  className="relative flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-3 text-center"
                >
                  <ImagePlus className="h-6 w-6 text-orange-500 mb-1" />
                  <span className="w-full truncate text-xs text-slate-600">
                    {file.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    className="mt-2 text-xs font-medium text-red-600 hover:underline"
                  >
                    Remover
                  </button>
                </div>
              ))}

              {files.length < 6 && (
                <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 p-4 text-center text-slate-500 hover:border-orange-400 hover:bg-orange-50/40 transition">
                  <Upload className="h-5 w-5 text-orange-500 mb-1" />
                  <span className="text-xs font-medium">Adicionar Fotos</span>
                  <input
                    type="file"
                    multiple
                    accept="image/png, image/jpeg, image/webp"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                </label>
              )}
            </div>
          </div>

          {/* Variantes e Estoque */}
          <div className="border-t border-slate-200 pt-6">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Variações e Estoque
                </h2>
                <p className="text-xs text-slate-500">
                  Ex: Cor, Tamanho ou Voltagem. Deixe &quot;Padrão&quot; se for item único.
                </p>
              </div>
              <button
                type="button"
                onClick={addVariant}
                className="inline-flex items-center gap-1 rounded-lg border border-orange-200 bg-orange-50 px-3 py-1.5 text-xs font-semibold text-orange-600 hover:bg-orange-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Adicionar Variação
              </button>
            </div>

            <div className="space-y-3">
              {variants.map((variant, index) => (
                <div
                  key={index}
                  className="grid grid-cols-1 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-12 items-end"
                >
                  <div className="sm:col-span-5">
                    <label className="block text-xs font-medium text-slate-600">
                      Nome da Variação
                    </label>
                    <input
                      type="text"
                      required
                      value={variant.name}
                      onChange={(e) =>
                        updateVariant(index, 'name', e.target.value)
                      }
                      placeholder="Ex: Preto - 110V"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-600">
                      Estoque
                    </label>
                    <input
                      type="number"
                      min="0"
                      required
                      value={variant.stock_quantity}
                      onChange={(e) =>
                        updateVariant(
                          index,
                          'stock_quantity',
                          parseInt(e.target.value) || 0
                        )
                      }
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-3">
                    <label className="block text-xs font-medium text-slate-600">
                      Preço Específico (Opcional)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={variant.price_override}
                      onChange={(e) =>
                        updateVariant(index, 'price_override', e.target.value)
                      }
                      placeholder="R$"
                      className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm"
                    />
                  </div>

                  <div className="sm:col-span-1 flex justify-end">
                    <button
                      type="button"
                      onClick={() => removeVariant(index)}
                      disabled={variants.length === 1}
                      className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"
                      title="Remover variação"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-slate-200 pt-6 flex justify-end gap-3">
            <Link
              href="/seller/dashboard"
              className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancelar
            </Link>
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-lg bg-orange-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60 transition"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Publicar Produto
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}