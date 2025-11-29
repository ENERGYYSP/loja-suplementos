# Loja Suplementos - Versão Completa (Next.js)

## O que tem aqui
- Frontend Next.js (pasta `pages`)
- API routes para integração com Bling (produtos, estoque, pedidos)
- Integração com MercadoPago (criar preference)
- Admin simples com login JWT

## Rodando localmente
1. Copie o projeto
2. Crie `.env.local` baseado em `.env.example`
3. `npm install`
4. `npm run dev`
5. Abra http://localhost:3000

## Atenção
- Nunca exponha BLING_API_KEY no frontend. Aqui as chamadas ao Bling passam pelas API routes.
- Este projeto é um scaffold de exemplo — ajustar conforme especificações da sua conta Bling / MercadoPago.
