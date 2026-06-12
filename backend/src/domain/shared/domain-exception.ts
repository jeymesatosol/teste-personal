/**
 * Erro de violação de invariante de domínio (regra de negócio). Distingue-se
 * de erros técnicos: a camada de apresentação o traduz em 4xx, não 5xx.
 */
export class DomainException extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainException';
  }
}
