import { BaseModel, column, belongsTo, hasMany, BelongsTo, HasMany } from '@ioc:Adonis/Lucid/Orm'
import Place from './Place'
import OrderItem from './OrderItem'

export default class Order extends BaseModel {
  public static table = 'orders'

  @column({ isPrimary: true })
  public id: number

  @column()
  public placeId: number

  @column()
  public token: number

  @column()
  public status: 'pending' | 'preparing' | 'ready' | 'delivered'

  @column.dateTime({ autoCreate: true })
  public createdAt: Date

  @belongsTo(() => Place)
  public place: BelongsTo<typeof Place>

  @hasMany(() => OrderItem)
  public items: HasMany<typeof OrderItem>
}
