'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { Store, Upload, Loader2 } from 'lucide-react'

export default function SellerOnboardingPage() {
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [logoFile, setLogoFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const router = useRouter()
  const supabase = createClient()

  function generateSlug(text: string) {
    return text
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '')
  }

  async function handleCreateStore(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)

    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
      return
    }

    let logoUrl: string | null = null

    if (logoFile) {
      const fileExt = logoFile.name.split('.').pop()
      const filePath = `${user.id}/logo-${Date.now()}.${fileExt}`

      const { error: uploadError } = await supabase.storage
        .from('store-assets')
        .upload(filePath, logoFile)

      if (uploadError) {
        setError('Erro ao enviar o logotipo: ' + uploadError.message)
        setLoading(false)
        return
      }

      const { data: publicUrlData } = supabase.storage
        .from('store-assets')
        .getPublicUrl(filePath)

      logoUrl = publicUrlData.publicUrl
    }

    const slug = `${generateSlug(name)}-${Math.floor(1000 + Math.random() * 9000)}`

    const { error: storeError } = await supabase.from('stores').insert({
      owner_id: user.id,
      name,
      slug,
      description,
      logo_url: logoUrl,
    })

    if (storeError) {
      setError('Erro ao criar loja: ' + storeError.message)
      setLoading(false)
      return
    }

    await supabase.from('profiles').update({ is_seller: true }).eq('id', user.id)

    router.push('/seller/dashboard')
    router.refresh()
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-12">
      <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-100 text-orange-600">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900">Abra sua Loja no Good Savings</h1>
            <p className="text-sm text-slate-500">
              Comece a anunciar seus produtos para milhares de compradores.
            </p>
          </div>
        </div>

        {error && (
          <div className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 border border-red-200">
            {error}
          </div>
        )}

        <form onSubmit={handleCreateStore} className="space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700">Nome da Loja *</label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: TechZone Oficial"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Descrição da Loja</label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Conte aos clientes o que você vende, prazos de envio e diferenciais..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 focus:border-orange-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Logotipo da Loja</label>
            <label className="mt-1 flex cursor-pointer items-center justify-center gap-2 rounded-lg border-2 border-dashed border-slate-300 px-4 py-6 text-sm text-slate-600 hover:border-orange-400 hover:bg-orange-50/40 transition">
              <Upload className="h-5 w-5 text-orange-500" />
              <span>{logoFile ? logoFile.name : 'Clique para selecionar uma imagem (PNG, JPG, WEBP)'}</span>
              <input
                type="file"
                accept="image/png, image/jpeg, image/webp"
                className="hidden"
                onChange={(e) => setLogoFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-orange-600 py-2.5 text-sm font-semibold text-white hover:bg-orange-700 disabled:opacity-60 transition"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Criar Minha Loja
          </button>
        </form>
      </div>
    </div>
  )
}