import Route from '@ioc:Adonis/Core/Route'

Route.group(() => {
  // create order for a place
  Route.post('/:id/order', 'PlaceOrdersController.store')
  // list orders for a place
  Route.get('/:id/orders', 'PlaceOrdersController.list')
  // update status
  Route.put('/:id/orders/:orderId/status', 'PlaceOrdersController.updateStatus')
  // SSE stream for realtime updates
  Route.get('/:id/orders/stream', 'PlaceOrdersController.stream')
}).prefix('place')
