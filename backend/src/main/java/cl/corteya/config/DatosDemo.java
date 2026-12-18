package cl.corteya.config;

import cl.corteya.dominio.Barbero;
import cl.corteya.dominio.Cita;
import cl.corteya.dominio.EstadoCita;
import cl.corteya.dominio.Servicio;
import cl.corteya.repositorio.BarberoRepositorio;
import cl.corteya.repositorio.CitaRepositorio;
import cl.corteya.repositorio.ServicioRepositorio;
import java.time.Clock;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Random;
import java.util.Set;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/**
 * Con corteya.demo.generar-citas=true crea citas de ejemplo (último mes atendido y próxima
 * semana reservada) para mostrar el panel con datos.
 *
 * <p>En un despliegue público las citas de ejemplo envejecen, así que se regeneran al arrancar
 * si no se creó ninguna cita en las últimas 24 horas, y cada día a las 04:00 de la barbería.
 */
@Component
@ConditionalOnProperty(name = "corteya.demo.generar-citas", havingValue = "true")
public class DatosDemo implements ApplicationRunner {

    private static final Logger log = LoggerFactory.getLogger(DatosDemo.class);
    private static final String[] CLIENTES = {
        "Benjamín Soto", "Vicente Muñoz", "Martín Díaz", "Joaquín Pérez", "Agustín Reyes", "Lucas Morales",
        "Felipe Castro", "Ignacio Torres", "Sebastián Flores", "Cristián Araya", "Francisco Silva", "Nicolás Rojas",
    };

    private final CitaRepositorio citas;
    private final BarberoRepositorio barberos;
    private final ServicioRepositorio servicios;
    private final CorteYaProperties props;
    private final Clock reloj;

    public DatosDemo(CitaRepositorio citas, BarberoRepositorio barberos, ServicioRepositorio servicios,
                     CorteYaProperties props, Clock reloj) {
        this.citas = citas;
        this.barberos = barberos;
        this.servicios = servicios;
        this.props = props;
        this.reloj = reloj;
    }

    @Override
    @Transactional
    public void run(ApplicationArguments args) {
        LocalDateTime ultima = citas.ultimaCreacion();
        if (ultima == null || ultima.isBefore(LocalDateTime.now(reloj).minusDays(1))) {
            regenerar();
        }
    }

    @Scheduled(cron = "0 0 4 * * *", zone = "${corteya.zona-horaria}")
    @Transactional
    public void regenerar() {
        citas.deleteAllInBatch();
        var azar = new Random(7);
        var azar = new Random(7);
        List<Barbero> listaBarberos = barberos.findByActivoTrueOrderByNombre();
        List<Servicio> listaServicios = servicios.findByActivoTrueOrderByPrecio();
        LocalDateTime ahora = LocalDateTime.now(reloj);
        LocalDate hoy = ahora.toLocalDate();
        var nuevas = new ArrayList<Cita>();
        var codigos = new HashSet<String>();

        for (LocalDate dia = hoy.minusDays(30); !dia.isAfter(hoy.plusDays(7)); dia = dia.plusDays(1)) {
            if (!props.horario().diasAbiertos().contains(dia.getDayOfWeek())) {
                continue;
            }
            for (Barbero barbero : listaBarberos) {
                LocalDateTime t = dia.atTime(props.horario().horaApertura());
                LocalDateTime cierre = dia.atTime(props.horario().horaCierre());
                double ocupacion = dia.isAfter(hoy) ? 0.35 : 0.6;
                while (t.isBefore(cierre)) {
                    Servicio servicio = listaServicios.get(azar.nextInt(listaServicios.size()));
                    if (t.plusMinutes(servicio.getDuracionMinutos()).isAfter(cierre)) {
                        break;
                    }
                    if (azar.nextDouble() < ocupacion) {
                        String nombre = CLIENTES[azar.nextInt(CLIENTES.length)];
                        var cliente = new Cita.Cliente(nombre, "+56 9 " + (5000_0000 + azar.nextInt(4999_9999)), null);
                        var cita = new Cita(codigo(azar, codigos), barbero, servicio, cliente, t,
                                t.minusDays(2).isBefore(ahora) ? t.minusDays(2) : ahora);
                        if (t.isBefore(ahora)) {
                            double r = azar.nextDouble();
                            cita.cambiarEstado(r < 0.08 ? EstadoCita.CANCELADA : r < 0.14 ? EstadoCita.NO_ASISTIO : EstadoCita.ATENDIDA);
                        }
                        nuevas.add(cita);
                        t = t.plusMinutes(servicio.getDuracionMinutos());
                    } else {
                        t = t.plusMinutes(30);
                    }
                }
            }
        }
        citas.saveAll(nuevas);
        log.info("Datos demo: {} citas de ejemplo creadas", nuevas.size());
    }

    /** Mismo formato que las reservas reales: 6 caracteres sin letras ni números confundibles. */
    private static String codigo(Random azar, Set<String> usados) {
        String alfabeto = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
        String codigo;
        do {
            var sb = new StringBuilder(6);
            for (int i = 0; i < 6; i++) {
                sb.append(alfabeto.charAt(azar.nextInt(alfabeto.length())));
            }
            codigo = sb.toString();
        } while (!usados.add(codigo));
        return codigo;
    }
}
