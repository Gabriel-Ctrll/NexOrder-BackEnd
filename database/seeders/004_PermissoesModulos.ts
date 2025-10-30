import BaseSeeder from "@ioc:Adonis/Lucid/Seeder";
import Modulo from "App/Models/Modulo";
import Permissao from "App/Models/Permissao";

export default class extends BaseSeeder {
  public async run() {
    const moduloPerfis = await Modulo.query().where("nome", "Perfis").firstOrFail();
    const moduloUsuarios = await Modulo.query().where("nome", "Usuários").firstOrFail();
    const moduloTemas = await Modulo.query().where("nome", "Temas").firstOrFail();
    const moduloItensMenu = await Modulo.query().where("nome", "Itens Menu").firstOrFail();
    const moduloLogs = await Modulo.query().where("nome", "Logs").firstOrFail();

    await Permissao.fetchOrCreateMany(
      ["slug", "moduloId"],
      [
        // CRUD perfis
        {
          moduloId: moduloPerfis.id,
          label: "Listar perfis",
          slug: "perfis-listar",
        },
        {
          moduloId: moduloPerfis.id,
          label: "Cadastrar perfil",
          slug: "perfis-criar",
        },
        {
          moduloId: moduloPerfis.id,
          label: "Editar perfil",
          slug: "perfis-editar",
        },
        {
          moduloId: moduloPerfis.id,
          label: "Deletar perfil",
          slug: "perfis-deletar",
        },

        // CRUD usuários
        {
          moduloId: moduloUsuarios.id,
          label: "Listar usuário",
          slug: "usuarios-listar",
        },
        {
          moduloId: moduloUsuarios.id,
          label: "Cadastrar usuário",
          slug: "usuarios-criar",
        },
        {
          moduloId: moduloUsuarios.id,
          label: "Editar usuário",
          slug: "usuarios-editar",
        },
        {
          moduloId: moduloUsuarios.id,
          label: "Deletar usuário",
          slug: "usuarios-deletar",
        },
        {
          moduloId: moduloUsuarios.id,
          label: "Alterar status usuário",
          slug: "usuarios-alterar-status",
        },
        {
          moduloId: moduloUsuarios.id,
          label: "Alterar permissões usuário",
          slug: "usuarios-alterar-permissao",
        },

        // CRUD temas
        {
          moduloId: moduloTemas.id,
          label: "Listar temas",
          slug: "temas-listar",
        },
        {
          moduloId: moduloTemas.id,
          label: "Cadastrar tema",
          slug: "temas-criar",
        },
        {
          moduloId: moduloTemas.id,
          label: "Editar tema",
          slug: "temas-editar",
        },
        {
          moduloId: moduloTemas.id,
          label: "Deletar tema",
          slug: "temas-deletar",
        },
        {
          moduloId: moduloTemas.id,
          label: "Alterar status tema",
          slug: "temas-alterar-status",
        },

        // CRUD itens menu
        {
          moduloId: moduloItensMenu.id,
          label: "Listar itens do menu (tabela de administração)",
          slug: "itens-menu-listar",
        },
        {
          moduloId: moduloItensMenu.id,
          label: "Cadastrar item do menu",
          slug: "itens-menu-criar",
        },
        {
          moduloId: moduloItensMenu.id,
          label: "Editar item do menu",
          slug: "itens-menu-editar",
        },
        {
          moduloId: moduloItensMenu.id,
          label: "Deletar item do menu",
          slug: "itens-menu-deletar",
        },

        // Logs
        {
          moduloId: moduloLogs.id,
          label: "Listar logs",
          slug: "logs-listar",
        },
      ]
    );
  }
}
