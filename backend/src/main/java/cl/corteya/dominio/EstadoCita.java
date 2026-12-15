package cl.corteya.dominio;

public enum EstadoCita {
    /** Reservada y pendiente de atender. */
    CONFIRMADA,
    /** El cliente fue atendido. */
    ATENDIDA,
    /** Cancelada por el cliente o la barbería: libera el horario. */
    CANCELADA,
    /** El cliente no llegó. */
    NO_ASISTIO
}
