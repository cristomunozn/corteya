package cl.corteya.config;

import java.time.Clock;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class AppConfig {

    /** Reloj en la zona horaria de la barbería. Los tests lo reemplazan por uno fijo. */
    @Bean
    public Clock reloj(CorteYaProperties props) {
        return Clock.system(props.zonaHoraria());
    }
}
