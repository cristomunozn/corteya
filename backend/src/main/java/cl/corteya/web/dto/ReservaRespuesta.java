package cl.corteya.web.dto;

import cl.corteya.dominio.Cita;
import cl.corteya.dominio.EstadoCita;
import java.time.LocalDateTime;

/** Lo que ve el cliente de su reserva (sin teléfono ni correo). */
public record ReservaRespuesta(
        String codigo,
        EstadoCita estado,
        String cliente,
        String barbero,
        String servicio,
        int duracionMinutos,
        LocalDateTime inicio,
        LocalDateTime fin,
        int precio) {

    public static ReservaRespuesta de(Cita c) {
        return new ReservaRespuesta(c.getCodigo(), c.getEstado(), c.getClienteNombre(), c.getBarbero().getNombre(),
                c.getServicio().getNombre(), c.getServicio().getDuracionMinutos(), c.getInicio(), c.getFin(), c.getPrecio());
    }
}
