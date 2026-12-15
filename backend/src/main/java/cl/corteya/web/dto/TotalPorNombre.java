package cl.corteya.web.dto;

/** Cantidad de citas e ingresos agrupados por un nombre (servicio o barbero). */
public record TotalPorNombre(String nombre, Long cantidad, Long ingresos) {
}
