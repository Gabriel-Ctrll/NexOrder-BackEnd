import { EventEmitter } from 'events'

class OrderEvents extends EventEmitter {
  // singleton
}

const orderEvents = new OrderEvents()
export default orderEvents
