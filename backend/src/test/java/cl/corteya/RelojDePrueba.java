package cl.corteya;

import java.time.Clock;
import java.time.LocalDateTime;
import java.time.ZoneId;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;

/** Fija "ahora" en el martes 15 de diciembre de 2026 a las 11:05 para que los tests sean repetibles. */
@TestConfiguration
public class RelojDePrueba {

    public static final ZoneId ZONA = ZoneId.of("America/Santiago");
    public static final LocalDateTime AHORA = LocalDateTime.of(2026, 12, 15, 11, 5);

    @Bean
    @Primary
    public Clock relojFijo() {
        return Clock.fixed(AHORA.atZone(ZONA).toInstant(), ZONA);
    }
}
