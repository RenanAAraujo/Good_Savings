import Link from 'next/link'
import { ShoppingBag, Search, Store, User, Package } from 'lucide-react'
import { createClient } from '@/utils/supabase/server'
import CartBadgeLink from '@/components/CartBadgeLink'

export default async function Navbar() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  let store = null
  if (user) {
    const { data } = await supabase
      .from('stores')
      .select('id, name, slug')
      .eq('owner_id', user.id)
      .single()
    store = data
  }

  return (
    <header className="sticky top-0 z-50 bg-gradient-to-r from-orange-600 to-orange-500 text-white shadow-md">
      {/* Barra superior utilitária */}
      <div className="border-b border-orange-400/30 text-xs">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-1.5">
          <div className="flex items-center gap-4">
            <Link
              href={store ? '/seller/dashboard' : '/seller/onboarding'}
              className="flex items-center gap-1.5 font-medium hover:text-orange-100 transition"
            >
              <Store className="h-3.5 w-3.5" />
              {store ? `Minha Loja (${store.name})` : 'Central do Vendedor'}
            </Link>
            <span className="hidden sm:inline text-orange-200">|</span>
            <span className="hidden sm:inline text-orange-100">
              Frete grátis em compras acima de R$ 49
            </span>
          </div>

          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link href="/orders" className="flex items-center gap-1 hover:text-orange-100">
                  <Package className="h-3.5 w-3.5" />
                  Meus Pedidos
                </Link>
                <span className="text-orange-200">|</span>
                <form action="/auth/signout" method="post">
                  <button type="submit" className="hover:underline">
                    Sair
                  </button>
                </form>
              </>
            ) : (
              <div className="flex items-center gap-3 font-medium">
                <Link href="/login?mode=signup" className="hover:text-orange-100">
                  Cadastrar
                </Link>
                <span className="text-orange-200">|</span>
                <Link href="/login" className="hover:text-orange-100">
                  Entrar
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Barra principal: Logo + Busca + Carrinho */}
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3.5 sm:gap-8">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white text-orange-600 shadow-sm">
            <ShoppingBag className="h-5 w-5 stroke-[2.5]" />
          </div>
          <div className="flex flex-col">
            <span className="text-xl font-extrabold tracking-tight leading-none">
              Good Savings
            </span>
            <span className="text-[10px] font-medium uppercase tracking-wider text-orange-100">
              Marketplace
            </span>
          </div>
        </Link>

        {/* Barra de Pesquisa */}
        <form action="/search" method="get" className="flex-1">
          <div className="flex w-full overflow-hidden rounded-md bg-white p-1 shadow-sm focus-within:ring-2 focus-within:ring-orange-300">
            <input
              type="text"
              name="q"
              placeholder="Buscar produtos, marcas e lojas no Good Savings..."
              className="w-full px-3 py-1.5 text-sm text-slate-800 placeholder-slate-400 focus:outline-none"
            />
            <button
              type="submit"
              aria-label="Buscar"
              className="flex items-center justify-center rounded bg-orange-600 px-5 py-1.5 text-white hover:bg-orange-700 transition"
            >
              <Search className="h-4 w-4" />
            </button>
          </div>
        </form>

        {/* Carrinho e Perfil */}
        <div className="flex items-center gap-3 shrink-0">
          <CartBadgeLink />

          {user && (
            <Link
              href="/profile"
              className="hidden md:flex items-center gap-2 rounded-full bg-orange-600/50 px-3 py-1.5 text-xs font-medium hover:bg-orange-600 transition"
            >
              <User className="h-4 w-4" />
              <span className="max-w-[100px] truncate">
                {user.user_metadata?.full_name || user.email?.split('@')[0]}
              </span>
            </Link>
          )}
        </div>
      </div>
    </header>
  )
}