package cl.corteya.servicio;

import cl.corteya.config.CorteYaProperties;
import cl.corteya.dominio.Barbero;
import cl.corteya.dominio.EstadoCita;
import cl.corteya.dominio.Servicio;
import cl.corteya.excepcion.NoEncontradoException;
import cl.corteya.repositorio.BarberoRepositorio;
import cl.corteya.repositorio.CitaRepositorio;
import cl.corteya.repositorio.ServicioRepositorio;
import cl.corteya.servicio.CalculoHorario.Intervalo;
import cl.corteya.web.dto.DisponibilidadRespuesta;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class DisponibilidadServicio {

    private static final DateTimeFormatter HH_MM = DateTimeFormatter.ofPattern("HH:mm");

    private final CitaRepositorio citas;
    private final BarberoRepositorio barberos;
    private final ServicioRepositorio servicios;
    private final CorteYaProperties props;
    private final Clock reloj;

    public DisponibilidadServicio(CitaRepositorio citas, BarberoRepositorio barberos, ServicioRepositorio servicios,
                                  CorteYaProperties props, Clock reloj) {
        this.citas = citas;
        this.barberos = barberos;
        this.servicios = servicios;
        this.props = props;
        this.reloj = reloj;
    }

    public DisponibilidadRespuesta consultar(Long barberoId, Long servicioId, LocalDate fecha) {
        Barbero barbero = barberos.findById(barberoId).filter(Barbero::isActivo)
                .orElseThrow(() -> new NoEncontradoException("Barbero no encontrado"));
        Servicio servicio = servicios.findById(servicioId).filter(Servicio::isActivo)
                .orElseThrow(() -> new NoEncontradoException("Servicio no encontrado"));

        Optional<String> cerrado = motivoNoReservable(fecha);
        List<String> horas = horasLibres(barbero, servicio, fecha).stream().map(HH_MM::format).toList();
        return new DisponibilidadRespuesta(fecha, cerrado.isEmpty(), cerrado.orElse(null), horas);
    }

    /** Por qué no se puede reservar ese día, o vacío si sí se puede. */
    public Optional<String> motivoNoReservable(LocalDate fecha) {
        LocalDate hoy = LocalDate.now(reloj);
        int diasMaximos = props.reservas().diasMaximos();
        if (fecha.isBefore(hoy)) {
            return Optional.of("Esa fecha ya pasó");
        }
        if (fecha.isAfter(hoy.plusDays(diasMaximos))) {
            return Optional.of("Puedes reservar con hasta " + diasMaximos + " días de anticipación");
        }
        if (!props.horario().diasAbiertos().contains(fecha.getDayOfWeek())) {
            return Optional.of("La barbería no atiende ese día");
        }
        return Optional.empty();
    }

    public List<LocalTime> horasLibres(Barbero barbero, Servicio servicio, LocalDate fecha) {
        if (motivoNoReservable(fecha).isPresent()) {
            return List.of();
        }
        List<Intervalo> ocupados = citas
                .ocupadas(barbero.getId(), fecha.atStartOfDay(), fecha.plusDays(1).atStartOfDay(), EstadoCita.CANCELADA)
                .stream()
                .map(c -> new Intervalo(c.getInicio(), c.getFin()))
                .toList();
        LocalDateTime minimoInicio = LocalDateTime.now(reloj).plusMinutes(props.reservas().anticipacionMinimaMinutos());
        var horario = props.horario();
        return CalculoHorario.horasLibres(fecha, horario.horaApertura(), horario.horaCierre(), horario.intervaloMinutos(),
                servicio.getDuracionMinutos(), ocupados, minimoInicio);
    }
}
