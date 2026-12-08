🛍️ Good Savings — Multi-Vendor E-Commerce Marketplace

O Good Savings é uma plataforma completa de marketplace multivendedor (inspirada em arquiteturas como Shopee e AliExpress), desenvolvida com Next.js (App Router), TypeScript, Tailwind CSS e Supabase.

O projeto foi projetado para resolver desafios reais de sistemas de e-commerce escaláveis, incluindo gestão independente de lojas, catálogos com múltiplas variantes, divisão automática de carrinho e sub-pedidos por vendedor, controle de estoque e segurança a nível de linha (Row Level Security).

✨ Principais Funcionalidades

🛒 Experiência do Comprador

Vitrine Dinâmica: Página inicial com banner promocional, navegação por categorias, seção de Ofertas Relâmpago com cronômetro regressivo ao vivo e catálogo de descobertas.

Busca e Filtragem: Pesquisa por palavras-chave combinada com filtros por categoria, frete grátis e ofertas ativas.

Página de Produto Completa: Galeria de imagens interativa, seleção de variantes (ex: cor, voltagem, tamanho) com preços e estoques independentes, simulador de frete por CEP e sistema de avaliações com estrelas.

Vitrine Pública da Loja (/store/[slug]): Página dedicada para cada lojista exibir sua identidade visual, reputação e catálogo próprio.

Carrinho Inteligente Agrupado por Loja: Persistência local com cálculo de frete individualizado por vendedor.

Checkout e Rastreamento: Fluxo de finalização com endereço de entrega, escolha de pagamento (Pix ou Cartão) e acompanhamento detalhado do status de cada pacote (Preparando Envio, Em Trânsito, Entregue) com código de rastreio.

🏪 Central do Vendedor (Multi-Vendor)

Onboarding de Lojistas: Qualquer usuário autenticado pode ativar o modo vendedor, criar sua loja personalizada e fazer upload de logotipo via Supabase Storage.

Dashboard de Gestão: Visão consolidada de produtos cadastrados, volume de vendas e avaliação média da loja.

CRUD de Produtos e Variantes: Publicação de anúncios com múltiplas imagens, preços promocionais, selos de destaque e cadastro dinâmico de variações.

Painel de Despacho de Pedidos: Visualização dos sub-pedidos recebidos pela loja, endereço do comprador e atualização de status e código de rastreio em tempo real.

🛠️ Stack Tecnológica

Framework: Next.js 16 (App Router, Server Components, Server Actions & Proxy/Middleware)

Linguagem: TypeScript

Estilização & Ícones: Tailwind CSS & Lucide React

Backend as a Service (BaaS): Supabase

PostgreSQL: Modelagem relacional multivendedor.

Supabase Auth: Autenticação SSR via @supabase/ssr.

Row Level Security (RLS): Políticas granulares isolando dados públicos, dados de compradores e operações exclusivas de lojistas.

Supabase Storage: Buckets públicos (store-assets e product-images) com políticas de upload autenticado.

🗄️ Arquitetura do Banco de Dados

O modelo relacional foi estruturado para suportar compras que envolvem múltiplos vendedores em uma única transação:

auth.users ──▶ profiles (1:1) ──▶ stores (1:1) ──▶ products (1:N) ──▶ product_variants (1:N)
                  │                                      │
                  ▼                                      ▼
               orders (1:N) ──▶ store_orders (1:N) ──▶ order_items (1:N)


orders vs store_orders: Quando um cliente finaliza um carrinho contendo itens de 3 lojas diferentes, o sistema gera 1 pedido mestre (orders) para o pagamento do comprador e 3 sub-pedidos (store_orders) independentes para que cada vendedor gerencie seu próprio envio e rastreamento.

🚀 Como Executar Localmente

Pré-requisitos

Node.js 18+ instalado

Uma conta gratuita no Supabase

1. Clone o repositório e instale as dependências

git clone https://github.com/seu-usuario/good-savings.git
cd good-savings
npm install


2. Configure as variáveis de ambiente

Crie um arquivo .env.local na raiz do projeto e adicione as credenciais do seu projeto Supabase:

NEXT_PUBLIC_SUPABASE_URL=sua_project_url_do_supabase
NEXT_PUBLIC_SUPABASE_ANON_KEY=sua_anon_ou_publishable_key


3. Configure o Banco de Dados e Storage no Supabase

Acesse o SQL Editor do seu projeto no Supabase e execute os scripts de criação das tabelas (profiles, stores, categories, products, product_variants, orders, store_orders, order_items, reviews), triggers e políticas de RLS.

No menu Storage, crie dois buckets públicos:

store-assets

product-images

Aplique as políticas de acesso de leitura pública e upload autenticado nos buckets.

4. Inicie o servidor de desenvolvimento

npm run dev


Acesse http://localhost:3000 no seu navegador.

📁 Estrutura de Pastas

src/
├── app/
│   ├── auth/signout/          # Rota de encerramento de sessão
│   ├── cart/                  # Carrinho agrupado por loja
│   ├── checkout/              # Finalização de pedido multivendedor
│   ├── login/                 # Autenticação (Login e Cadastro)
│   ├── orders/                # Histórico e rastreio de pedidos do comprador
│   ├── product/[slug]/        # Página de detalhes do produto e avaliações
│   ├── search/                # Busca e filtragem de catálogo
│   ├── seller/
│   │   ├── dashboard/         # Painel principal do vendedor
│   │   ├── onboarding/        # Criação de loja
│   │   ├── orders/            # Gestão de envios e rastreamento
│   │   └── products/new/      # Cadastro de produtos e variantes
│   └── store/[slug]/          # Vitrine pública da loja
├── components/                # Componentes reutilizáveis (Navbar, ProductCard, Reviews, etc.)
├── context/                   # Estado global do carrinho (CartContext)
├── utils/supabase/            # Clientes Supabase (Client & Server SSR)
└── proxy.ts                   # Atualização de sessão SSR (Next.js 16)


📄 Licença

Este projeto foi desenvolvido para fins de estudo e portfólio sob a licença MIT.
