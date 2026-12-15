package cl.corteya.web.dto;

import java.time.LocalDate;
import java.util.List;

/**
 * @param abierto false si ese día no se puede reservar (cerrado, fecha pasada o muy lejana)
 * @param motivo  explicación cuando abierto es false
 * @param horas   horas de inicio libres, en formato HH:mm
 */
public record DisponibilidadRespuesta(LocalDate fecha, boolean abierto, String motivo, List<String> horas) {
}
