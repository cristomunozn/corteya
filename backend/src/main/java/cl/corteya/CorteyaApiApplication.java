package cl.corteya;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;

@SpringBootApplication
@ConfigurationPropertiesScan
public class CorteyaApiApplication {

    public static void main(String[] args) {
        SpringApplication.run(CorteyaApiApplication.class, args);
    }
}
