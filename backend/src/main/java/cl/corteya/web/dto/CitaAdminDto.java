package cl.corteya.web.dto;

import cl.corteya.dominio.Cita;
import cl.corteya.dominio.EstadoCita;
import java.time.LocalDateTime;

/** Una cita con todos sus datos, para el panel del barbero. */
public record CitaAdminDto(
        Long id,
        String codigo,
        EstadoCita estado,
        LocalDateTime inicio,
        LocalDateTime fin,
        Long barberoId,
        String barbero,
        String servicio,
        int precio,
        String clienteNombre,
        String clienteTelefono,
        String clienteEmail) {

    public static CitaAdminDto de(Cita c) {
        return new CitaAdminDto(c.getId(), c.getCodigo(), c.getEstado(), c.getInicio(), c.getFin(),
                c.getBarbero().getId(), c.getBarbero().getNombre(), c.getServicio().getNombre(), c.getPrecio(),
                c.getClienteNombre(), c.getClienteTelefono(), c.getClienteEmail());
    }
}
