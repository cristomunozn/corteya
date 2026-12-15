package cl.corteya.servicio;

import cl.corteya.dominio.EstadoCita;
import cl.corteya.excepcion.NoEncontradoException;
import cl.corteya.repositorio.CitaRepositorio;
import cl.corteya.web.dto.CitaAdminDto;
import cl.corteya.web.dto.Estadisticas;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Operaciones del panel del barbero. */
@Service
public class AdminServicio {

    private static final List<EstadoCita> VIGENTES = List.of(EstadoCita.CONFIRMADA, EstadoCita.ATENDIDA);

    private final CitaRepositorio citas;

    public AdminServicio(CitaRepositorio citas) {
        this.citas = citas;
    }

    @Transactional(readOnly = true)
    public List<CitaAdminDto> agenda(LocalDate fecha) {
        return citas.conDetalleEntre(fecha.atStartOfDay(), fecha.plusDays(1).atStartOfDay())
                .stream().map(CitaAdminDto::de).toList();
    }

    @Transactional
    public CitaAdminDto cambiarEstado(Long id, EstadoCita estado) {
        var cita = citas.findById(id).orElseThrow(() -> new NoEncontradoException("Cita no encontrada"));
        cita.cambiarEstado(estado);
        return CitaAdminDto.de(cita);
    }

    @Transactional(readOnly = true)
    public Estadisticas estadisticas(YearMonth mes) {
        LocalDateTime desde = mes.atDay(1).atStartOfDay();
        LocalDateTime hasta = mes.plusMonths(1).atDay(1).atStartOfDay();

        Map<EstadoCita, long[]> porEstado = new EnumMap<>(EstadoCita.class);
        for (Object[] fila : citas.resumenPorEstado(desde, hasta)) {
            porEstado.put((EstadoCita) fila[0], new long[] {((Number) fila[1]).longValue(), ((Number) fila[2]).longValue()});
        }
        long atendidas = cantidad(porEstado, EstadoCita.ATENDIDA);
        long confirmadas = cantidad(porEstado, EstadoCita.CONFIRMADA);
        long canceladas = cantidad(porEstado, EstadoCita.CANCELADA);
        long noAsistio = cantidad(porEstado, EstadoCita.NO_ASISTIO);
        long ingresos = monto(porEstado, EstadoCita.ATENDIDA);

        return new Estadisticas(
                mes,
                atendidas + confirmadas + noAsistio,
                atendidas,
                confirmadas,
                canceladas,
                noAsistio,
                ingresos,
                ingresos + monto(porEstado, EstadoCita.CONFIRMADA),
                citas.totalesPorServicio(desde, hasta, VIGENTES),
                citas.totalesPorBarbero(desde, hasta, VIGENTES));
    }

    private static long cantidad(Map<EstadoCita, long[]> m, EstadoCita e) {
        return m.containsKey(e) ? m.get(e)[0] : 0;
    }

    private static long monto(Map<EstadoCita, long[]> m, EstadoCita e) {
        return m.containsKey(e) ? m.get(e)[1] : 0;
    }
}
