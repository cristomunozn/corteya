package cl.corteya.dominio;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import cl.corteya.excepcion.ReglaNegocioException;
import java.time.LocalDateTime;
import org.junit.jupiter.api.Test;

class CitaTest {

    private final Servicio corte = new Servicio("Corte", null, 45, 12000);
    private final Cita cita = new Cita("ABC234", new Barbero("Ana", null), corte,
            new Cita.Cliente("Juan", "+56911112222", null), LocalDateTime.of(2026, 12, 16, 10, 0), LocalDateTime.now());

    @Test
    void calculaElFinYGuardaElPrecioDelServicio() {
        assertThat(cita.getFin()).isEqualTo(LocalDateTime.of(2026, 12, 16, 10, 45));
        assertThat(cita.getPrecio()).isEqualTo(12000);
        assertThat(cita.getEstado()).isEqualTo(EstadoCita.CONFIRMADA);
    }

    @Test
    void unaCitaConfirmadaPuedeMarcarseAtendida() {
        cita.cambiarEstado(EstadoCita.ATENDIDA);
        assertThat(cita.getEstado()).isEqualTo(EstadoCita.ATENDIDA);
    }

    @Test
    void unaCitaFinalizadaNoCambiaDeEstado() {
        cita.cambiarEstado(EstadoCita.CANCELADA);
        assertThatThrownBy(() -> cita.cambiarEstado(EstadoCita.ATENDIDA))
                .isInstanceOf(ReglaNegocioException.class)
                .hasMessageContaining("cancelada");
    }
}
