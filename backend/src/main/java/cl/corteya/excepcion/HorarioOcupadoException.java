package cl.corteya.excepcion;

/** La hora pedida ya no está libre (otra persona la tomó). Responde 409. */
public class HorarioOcupadoException extends RuntimeException {
    public HorarioOcupadoException(String mensaje) {
        super(mensaje);
    }
}
