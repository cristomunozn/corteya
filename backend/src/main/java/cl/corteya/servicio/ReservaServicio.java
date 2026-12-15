package cl.corteya.servicio;

import cl.corteya.dominio.Barbero;
import cl.corteya.dominio.Cita;
import cl.corteya.dominio.EstadoCita;
import cl.corteya.dominio.Servicio;
import cl.corteya.excepcion.HorarioOcupadoException;
import cl.corteya.excepcion.NoEncontradoException;
import cl.corteya.excepcion.ReglaNegocioException;
import cl.corteya.repositorio.BarberoRepositorio;
import cl.corteya.repositorio.CitaRepositorio;
import cl.corteya.repositorio.ServicioRepositorio;
import cl.corteya.web.dto.NuevaReserva;
import cl.corteya.web.dto.ReservaRespuesta;
import java.security.SecureRandom;
import java.time.Clock;
import java.time.LocalDateTime;
import java.util.Locale;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class ReservaServicio {

    /** Sin 0/O ni 1/I para que el código no se confunda al dictarlo. */
    private static final String ALFABETO = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final int LARGO_CODIGO = 6;

    private final CitaRepositorio citas;
    private final BarberoRepositorio barberos;
    private final ServicioRepositorio servicios;
    private final DisponibilidadServicio disponibilidad;
    private final Clock reloj;
    private final SecureRandom azar = new SecureRandom();

    public ReservaServicio(CitaRepositorio citas, BarberoRepositorio barberos, ServicioRepositorio servicios,
                           DisponibilidadServicio disponibilidad, Clock reloj) {
        this.citas = citas;
        this.barberos = barberos;
        this.servicios = servicios;
        this.disponibilidad = disponibilidad;
        this.reloj = reloj;
    }

    @Transactional
    public ReservaRespuesta reservar(NuevaReserva datos) {
        // Bloquea al barbero: si dos personas reservan su misma hora al mismo tiempo,
        // la segunda espera y luego ve que la hora ya no está libre.
        Barbero barbero = barberos.bloquearPorId(datos.barberoId()).filter(Barbero::isActivo)
                .orElseThrow(() -> new NoEncontradoException("Barbero no encontrado"));
        Servicio servicio = servicios.findById(datos.servicioId()).filter(Servicio::isActivo)
                .orElseThrow(() -> new NoEncontradoException("Servicio no encontrado"));

        disponibilidad.motivoNoReservable(datos.fecha()).ifPresent(motivo -> {
            throw new ReglaNegocioException(motivo);
        });
        if (!disponibilidad.horasLibres(barbero, servicio, datos.fecha()).contains(datos.hora())) {
            throw new HorarioOcupadoException("La hora elegida ya no está disponible. Por favor elige otra.");
        }

        var cliente = new Cita.Cliente(
                datos.nombre().trim(),
                datos.telefono().trim(),
                datos.email() == null || datos.email().isBlank() ? null : datos.email().trim().toLowerCase(Locale.ROOT));
        var cita = new Cita(nuevoCodigo(), barbero, servicio, cliente, datos.fecha().atTime(datos.hora()), LocalDateTime.now(reloj));
        return ReservaRespuesta.de(citas.save(cita));
    }

    @Transactional(readOnly = true)
    public ReservaRespuesta buscar(String codigo) {
        return ReservaRespuesta.de(porCodigo(codigo));
    }

    @Transactional
    public ReservaRespuesta cancelar(String codigo) {
        Cita cita = porCodigo(codigo);
        if (cita.getEstado() == EstadoCita.CANCELADA) {
            throw new ReglaNegocioException("Esta reserva ya estaba cancelada");
        }
        if (!cita.getInicio().isAfter(LocalDateTime.now(reloj))) {
            throw new ReglaNegocioException("Solo puedes cancelar reservas que aún no empiezan");
        }
        cita.cambiarEstado(EstadoCita.CANCELADA);
        return ReservaRespuesta.de(cita);
    }

    private Cita porCodigo(String codigo) {
        return citas.findByCodigo(codigo.trim().toUpperCase(Locale.ROOT))
                .orElseThrow(() -> new NoEncontradoException("No encontramos una reserva con ese código"));
    }

    private String nuevoCodigo() {
        String codigo;
        do {
            var sb = new StringBuilder(LARGO_CODIGO);
            for (int i = 0; i < LARGO_CODIGO; i++) {
                sb.append(ALFABETO.charAt(azar.nextInt(ALFABETO.length())));
            }
            codigo = sb.toString();
        } while (citas.existsByCodigo(codigo));
        return codigo;
    }
}
