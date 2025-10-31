import { BaseModel, column, belongsTo, BelongsTo } from '@ioc:Adonis/Lucid/Orm'
import Order from './Order'
import Item from './Item'

export default class OrderItem extends BaseModel {
  public static table = 'order_items'

  @column({ isPrimary: true })
  public id: number

  @column()
  public orderId: number

  @column()
  public itemId: number

  @column()
  public quantity: number

  @column()
  public note: string | null

  @belongsTo(() => Order)
  public order: BelongsTo<typeof Order>

  @belongsTo(() => Item)
  public item: BelongsTo<typeof Item>
}
