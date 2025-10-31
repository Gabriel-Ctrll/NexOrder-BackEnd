import { BaseModel, column, belongsTo, BelongsTo } from '@ioc:Adonis/Lucid/Orm'
import Place from './Place'

export default class Item extends BaseModel {
  public static table = 'items'

  @column({ isPrimary: true })
  public id: number

  @column()
  public placeId: number

  @column()
  public name: string

  @column()
  public price: number

  @belongsTo(() => Place)
  public place: BelongsTo<typeof Place>
}
