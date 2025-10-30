import BaseSchema from "@ioc:Adonis/Lucid/Schema";

export default class extends BaseSchema {
  public async up() {
    this.schema.alterTable("permissoes", (table) => {
      table.dropForeign("tipo_id");
      table.dropUnique(["tipo_id", "modulo_id"]);
      table.dropColumn("tipo_id");
    });
    this.schema.dropTable("tipos_permissoes");
  }

  public async down() {}
}
