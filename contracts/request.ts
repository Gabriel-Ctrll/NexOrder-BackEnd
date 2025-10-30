import type { DateTime } from "luxon";

declare module "@ioc:Adonis/Core/Request" {
  interface RequestContract {
    /**
     * Obtém os campos field e sort enviados nos parâmetros da requisição
     *
     * @param acceptFields (opcional) Valores válidos para o campo field. Se definido, lança um
     * ApiError se o campo for inválido
     *
     * @return { { field: string, sort: "asc" | "desc" } }
     */
    getSortModel(acceptFields?: string[]): { field: string; sort: "asc" | "desc" };

    /**
     * Obtém os campos page e limit enviados nos parâmetros da requisição,
     * definido os valores padrão se não forem enviados
     *
     * @return { { page: number, limit: number } }
     */
    getPaginationModel(): { page: number; limit: number };

    /**
     * Busca um campo de data nos inputs da requisição e o retorna como um objeto DateTime
     *
     * Pode ser passado uma string de formato DateTime para validar. Por padrão será usado o formato
     * SQL (ano-mes-dia)
     *
     * @param field o nome do campo na requisição
     * @param defaultToNow (opcional) informa se deve usar a data atual como padrão. Se for false, o
     * método retorna null caso o campo não exista na requisição
     * @param format (opcional) format DateTime para validar o valor da data. Por padrão usa
     * ano-mes-dia. Ver formatos disponíveis em https://moment.github.io/luxon/#/parsing?id=table-of-tokens
     *
     * @return DateTime | null
     */
    inputDate(field: string, defaultToNow?: boolean, format?: string): DateTime | null;
  }
}
