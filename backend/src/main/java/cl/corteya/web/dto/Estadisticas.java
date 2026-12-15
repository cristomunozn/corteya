package cl.corteya.web.dto;

import java.time.YearMonth;
import java.util.List;

/**
 * Resumen de un mes para el panel.
 *
 * @param reservas          citas no canceladas
 * @param ingresos          suma de las citas atendidas
 * @param ingresosEstimados suma de las citas atendidas y las confirmadas pendientes
 * @param porServicio       citas atendidas y confirmadas por servicio
 * @param porBarbero        citas atendidas y confirmadas por barbero
 */
public record Estadisticas(
        YearMonth mes,
        long reservas,
        long atendidas,
        long confirmadas,
        long canceladas,
        long noAsistio,
        long ingresos,
        long ingresosEstimados,
        List<TotalPorNombre> porServicio,
        List<TotalPorNombre> porBarbero) {
}
