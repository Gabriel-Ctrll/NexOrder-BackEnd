# MVP: Peça & Retire (QR Orders) - Mudanças aplicadas

Resumo das alterações feitas no repositório para atender ao MVP descrito pelo usuário.

Arquivos e mudanças principais:

- Novos models em `app/Models`:
  - `Place.ts` - pontos físicos (barra, mesa, setor)
  - `Item.ts` - itens de menu associados ao `place`
  - `Order.ts` - pedidos criados pelos clientes
  - `OrderItem.ts` - itens associados a um pedido
  - `TokenSequence.ts` - sequência de tokens por `place`

- Novas migrations em `database/migrations` (prefixo `1720000000000_*`):
  - `1720000000000_places.ts`
  - `1720000000001_items.ts`
  - `1720000000002_orders.ts`
  - `1720000000003_order_items.ts`
  - `1720000000004_token_sequences.ts`

- Controller HTTP:
  - `app/Controllers/Http/PlaceOrdersController.ts` com métodos:
    - `store` (POST /place/:id/order) — cria pedido e gera token em transação
    - `list` (GET /place/:id/orders) — lista pedidos do place
    - `updateStatus` (PUT /place/:id/orders/:orderId/status) — atualiza status e emite evento
    - `stream` (GET /place/:id/orders/stream) — endpoint SSE para atualização em tempo real

- Serviço de eventos:
  - `app/Services/OrderEvents.ts` - singleton EventEmitter usado para broadcast in-process

- Rotas adicionadas:
  - `start/routes/qr_orders.ts` (importado em `start/routes.ts`)
    - POST /place/:id/order
    - GET /place/:id/orders
    - PUT /place/:id/orders/:orderId/status
    - GET /place/:id/orders/stream

Motivação técnica e observações:

- A geração de token sequencial é feita de forma transacional usando a tabela `token_sequences` para evitar colisões concorrentes.
- Para notificações em tempo real implementei um mecanismo SSE (Server-Sent Events) via `OrderEvents` e um endpoint de stream. SSE é simples e serve bem ao MVP (clientes apenas escutam updates). Mais tarde pode-se trocar para WebSocket (Socket.IO ou provider do Adonis) para comunicação bidirecional e fallback.
- Não implementei UI/PWA (front) nesta alteração — deixei endpoints e SSE prontos para consumo por um PWA que você pode criar como frontend estático.
- Não adicionei jobs de timeout/limpeza automática (recomendado como próxima tarefa — cron/Queue job).

Como testar localmente (sintético):

1. Ajuste `.env` com acesso ao banco e rode migrations:

   node ace migration:run

2. Insira um place e alguns items diretamente no banco (ou crie seeders):

   INSERT INTO places (name, slug, created_at, updated_at) VALUES ('Bar Demo','bar-demo', now(), now());

   INSERT INTO items (place_id, name, price, created_at, updated_at) VALUES (1, 'Cerveja', 8.50, now(), now());

3. Crie um pedido (exemplo via curl/Postman):

   POST /place/1/order
   Body: { "items": [{"id":1,"quantity":2}] }

4. Conecte um cliente SSE: `new EventSource('/place/1/orders/stream')` para ver eventos de `order_created` e `status_changed`.

Próximos passos sugeridos (priorizados):

1. Implementar rotina de timeout/expiração de pedidos pendentes.
2. Implementar painel do atendente (UI) com som/visuais para tokens prontos.
3. Trocar SSE por WebSocket para recursos avançados (chamada sonora, monitoração em tela grande).
4. Adicionar testes automáticos cobrindo geração de tokens concorrentes e fluxo de pedido.
