package cl.corteya.servicio;

import static org.assertj.core.api.Assertions.assertThat;

import cl.corteya.servicio.CalculoHorario.Intervalo;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import org.junit.jupiter.api.Test;

class CalculoHorarioTest {

    private static final LocalDate DIA = LocalDate.of(2026, 12, 16);
    private static final LocalTime APERTURA = LocalTime.of(10, 0);
    private static final LocalTime CIERRE = LocalTime.of(12, 0);
    private static final LocalDateTime SIN_LIMITE = DIA.atStartOfDay();

    private static List<LocalTime> horas(int duracion, List<Intervalo> ocupados, LocalDateTime minimo) {
        return CalculoHorario.horasLibres(DIA, APERTURA, CIERRE, 15, duracion, ocupados, minimo);
    }

    private static Intervalo cita(int h1, int m1, int h2, int m2) {
        return new Intervalo(DIA.atTime(h1, m1), DIA.atTime(h2, m2));
    }

    @Test
    void ofreceHorasCada15MinutosQueTerminanAntesDelCierre() {
        assertThat(horas(60, List.of(), SIN_LIMITE)).extracting(LocalTime::toString)
                .containsExactly("10:00", "10:15", "10:30", "10:45", "11:00");
    }

    @Test
    void quitaLasHorasQueSeCruzanConUnaCita() {
        // Cita de 10:30 a 11:00: un servicio de 30 min no puede empezar a las 10:15, 10:30 ni 10:45
        assertThat(horas(30, List.of(cita(10, 30, 11, 0)), SIN_LIMITE)).extracting(LocalTime::toString)
                .containsExactly("10:00", "11:00", "11:15", "11:30");
    }

    @Test
    void unaCitaQueTerminaJustoCuandoEmpiezaOtraNoChoca() {
        assertThat(horas(30, List.of(cita(10, 0, 10, 30)), SIN_LIMITE)).first().isEqualTo(LocalTime.of(10, 30));
    }

    @Test
    void respetaLaHoraMinimaDeInicio() {
        assertThat(horas(30, List.of(), DIA.atTime(10, 50))).first().isEqualTo(LocalTime.of(11, 0));
    }

    @Test
    void sinEspacioSuficienteNoHayHoras() {
        assertThat(horas(180, List.of(), SIN_LIMITE)).isEmpty();
    }
}
