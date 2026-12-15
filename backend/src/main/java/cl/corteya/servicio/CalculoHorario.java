package cl.corteya.servicio;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

/** Lógica pura (sin base de datos) para calcular las horas libres de un día. */
public final class CalculoHorario {

    private CalculoHorario() {
    }

    public record Intervalo(LocalDateTime inicio, LocalDateTime fin) {
        boolean seCruzaCon(LocalDateTime otroInicio, LocalDateTime otroFin) {
            return inicio.isBefore(otroFin) && fin.isAfter(otroInicio);
        }
    }

    /**
     * Horas de inicio posibles para un servicio de {@code duracionMinutos}, cada {@code intervaloMinutos},
     * que terminan antes del cierre, no se cruzan con {@code ocupados} y empiezan desde {@code minimoInicio}.
     */
    public static List<LocalTime> horasLibres(LocalDate fecha,
                                              LocalTime apertura,
                                              LocalTime cierre,
                                              int intervaloMinutos,
                                              int duracionMinutos,
                                              List<Intervalo> ocupados,
                                              LocalDateTime minimoInicio) {
        var libres = new ArrayList<LocalTime>();
        LocalDateTime limite = fecha.atTime(cierre);
        for (LocalDateTime inicio = fecha.atTime(apertura);
             !inicio.plusMinutes(duracionMinutos).isAfter(limite);
             inicio = inicio.plusMinutes(intervaloMinutos)) {
            LocalDateTime desde = inicio;
            LocalDateTime hasta = inicio.plusMinutes(duracionMinutos);
            if (desde.isBefore(minimoInicio)) {
                continue;
            }
            boolean ocupado = ocupados.stream().anyMatch(o -> o.seCruzaCon(desde, hasta));
            if (!ocupado) {
                libres.add(desde.toLocalTime());
            }
        }
        return libres;
    }
}
