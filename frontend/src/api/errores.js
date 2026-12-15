/** Error de la API con el código HTTP y, si hubo validación, los mensajes por campo. */
export class ApiError extends Error {
  constructor(status, mensaje, campos = {}) {
    super(mensaje);
    this.status = status;
    this.campos = campos ?? {};
  }
}
