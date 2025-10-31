import { BaseModel, column } from '@ioc:Adonis/Lucid/Orm'

export default class TokenSequence extends BaseModel {
  public static table = 'token_sequences'

  @column({ isPrimary: true })
  public id: number

  @column()
  public placeId: number

  @column()
  public next: number
}
