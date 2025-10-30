import type { ApplicationContract } from "@ioc:Adonis/Core/Application";

export default class AppProvider {
  constructor(protected app: ApplicationContract) {}

  public register() {
    // Register your own bindings
  }

  public async boot() {
    // IoC container is ready
    this.addRequestCustomMethods();
  }

  private async addRequestCustomMethods() {
    const Request = this.app.container.use("Adonis/Core/Request");
    const Env = this.app.container.use("Adonis/Core/Env");
    const { default: ApiError } = await import("App/Exceptions/ApiError");

    Request.macro("getSortModel", function (acceptFields?: string[]) {
      const field = this.input("field", ""); // obtém o campo a ser ordenado
      const sort = this.input("sort", "asc") == "asc" ? "asc" : "desc"; // obtem o tipo de ordenação (asc/desc)

      // Valida field recebido
      if (field && acceptFields?.length && !acceptFields.includes(field)) {
        throw new ApiError(
          `Campo '${field}' não suportado para ordenação. Os campos suportados são: ${acceptFields}`,
          400
        );
      }

      return { field, sort };
    });

    Request.macro("getPaginationModel", function () {
      const page = this.input("page", 1);
      const limit = this.input("per_page", Env.get("DEFAULT_PER_PAGE"));

      return { page, limit };
    });

    const { DateTime } = await import("luxon");
    Request.macro("inputDate", function (field, defaultToNow = true, format = "yyyy-MM-dd") {
      const strPeriodo = this.input(field, "");
      const defaultValue = defaultToNow ? DateTime.now() : null;
      const periodo = strPeriodo ? DateTime.fromFormat(strPeriodo, format) : defaultValue;

      if (periodo !== null && !periodo.isValid) {
        throw new ApiError(`A data informada está fora do formato: ${format}`, 400);
      }

      return periodo;
    });
  }

  public async ready() {
    // App is ready
  }

  public async shutdown() {
    // Cleanup, since app is going down
  }
}
