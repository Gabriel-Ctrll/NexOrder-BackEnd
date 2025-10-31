import { HttpContextContract } from '@ioc:Adonis/Core/HttpContext'
import Database from '@ioc:Adonis/Lucid/Database'
import OrderEvents from '../../Services/OrderEvents'

export default class PlaceOrdersController {
  public async store ({ params, request, response }: HttpContextContract) {
    const placeId = Number(params.id)
    const payload = request.only(['customer', 'items'])
    if (!payload.items || !Array.isArray(payload.items) || payload.items.length === 0) {
      return response.badRequest({ message: 'items is required' })
    }

    // create order in transaction, generating token per place safely
    const trx = await Database.transaction()
    try {
      // try to lock token_sequences row for update
      let seq = await trx.table('token_sequences').where('place_id', placeId).forUpdate().first()
      let token = 1
      if (seq) {
        token = seq.next
        await trx.table('token_sequences').where('place_id', placeId).update({ next: seq.next + 1 })
      } else {
        token = 1
        await trx.table('token_sequences').insert({ place_id: placeId, next: 2 })
      }

      const [orderId] = await trx.table('orders').insert({ place_id: placeId, token, status: 'pending' })

      const itemsToInsert = payload.items.map((it: any) => ({ order_id: orderId, item_id: it.id, quantity: it.quantity || 1, note: it.note || null }))
      if (itemsToInsert.length) {
        await trx.table('order_items').insert(itemsToInsert)
      }

      await trx.commit()

      const order = { id: orderId, place_id: placeId, token, status: 'pending' }
      // emit event for realtime updates
      OrderEvents.emit(`place:${placeId}`, { type: 'order_created', data: order })

      return response.created(order)
    } catch (err) {
      await trx.rollback()
      console.error(err)
      return response.internalServerError({ message: 'error creating order' })
    }
  }

  public async list ({ params, response }: HttpContextContract) {
    const placeId = Number(params.id)
    const orders = await Database.from('orders').where('place_id', placeId).orderBy('created_at', 'asc')
    return response.ok(orders)
  }

  public async updateStatus ({ params, request, response }: HttpContextContract) {
    const placeId = Number(params.id)
    const orderId = Number(params.orderId)
    const status = request.input('status')
    if (!['pending','preparing','ready','delivered'].includes(status)) {
      return response.badRequest({ message: 'invalid status' })
    }

    await Database.from('orders').where('id', orderId).update({ status })
    const order = await Database.from('orders').where('id', orderId).first()
    OrderEvents.emit(`place:${placeId}`, { type: 'status_changed', data: order })
    return response.ok(order)
  }

  public async stream ({ params, response, request }: HttpContextContract) {
    const placeId = Number(params.id)

    const res = response.response
    res.writeHead(200, {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    })

    const onEvent = (payload: any) => {
      if (!payload) return
      res.write(`data: ${JSON.stringify(payload)}\n\n`)
    }

    OrderEvents.on(`place:${placeId}`, onEvent)

    // initial ping
    res.write(`data: ${JSON.stringify({ type: 'connected' })}\n\n`)

    request.request.on('close', () => {
      OrderEvents.off(`place:${placeId}`, onEvent)
    })
  }
}
