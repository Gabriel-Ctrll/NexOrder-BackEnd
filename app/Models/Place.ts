import { BaseModel, column, hasMany, HasMany } from '@ioc:Adonis/Lucid/Orm'
import Order from './Order'
import Item from './Item'

export default class Place extends BaseModel {
  public static table = 'places'

  @column({ isPrimary: true })
  public id: number

  @column()
  public name: string

  @column()
  public slug: string

  @hasMany(() => Item)
  public items: HasMany<typeof Item>

  @hasMany(() => Order)
  public orders: HasMany<typeof Order>
}
