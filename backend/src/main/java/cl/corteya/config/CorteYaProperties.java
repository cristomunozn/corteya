package cl.corteya.config;

import java.time.DayOfWeek;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.Set;
import org.springframework.boot.context.properties.ConfigurationProperties;

/** Reglas de la barbería, leídas de application.properties (prefijo "corteya"). */
@ConfigurationProperties(prefix = "corteya")
public record CorteYaProperties(
        ZoneId zonaHoraria,
        Horario horario,
        Reservas reservas,
        Admin admin,
        Cors cors,
        Demo demo) {

    /** Horario de atención. apertura y cierre en formato HH:mm. */
    public record Horario(String apertura, String cierre, Set<DayOfWeek> diasAbiertos, int intervaloMinutos) {
        public LocalTime horaApertura() {
            return LocalTime.parse(apertura);
        }

        public LocalTime horaCierre() {
            return LocalTime.parse(cierre);
        }
    }

    /** anticipacionMinimaMinutos: no se puede reservar algo que empieza en menos de este tiempo. */
    public record Reservas(int anticipacionMinimaMinutos, int diasMaximos) {
    }

    public record Admin(String usuario, String password) {
    }

    public record Cors(List<String> origenes) {
    }

    public record Demo(boolean generarCitas) {
    }
}
