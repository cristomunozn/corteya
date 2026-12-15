package cl.corteya.excepcion;

/** La petición no cumple una regla del negocio (fecha pasada, día cerrado...). Responde 400. */
public class ReglaNegocioException extends RuntimeException {
    public ReglaNegocioException(String mensaje) {
        super(mensaje);
    }
}
