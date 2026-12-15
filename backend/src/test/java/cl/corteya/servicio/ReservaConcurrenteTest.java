package cl.corteya.servicio;

import static org.assertj.core.api.Assertions.assertThat;

import cl.corteya.RelojDePrueba;
import cl.corteya.excepcion.HorarioOcupadoException;
import cl.corteya.repositorio.CitaRepositorio;
import cl.corteya.web.dto.NuevaReserva;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.Callable;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;

/**
 * Varias personas intentan reservar la misma hora con el mismo barbero al mismo tiempo:
 * el bloqueo del barbero garantiza que solo una lo logra.
 */
@SpringBootTest
@Import(RelojDePrueba.class)
class ReservaConcurrenteTest {

    @Autowired
    ReservaServicio reservas;

    @Autowired
    CitaRepositorio citas;

    @AfterEach
    void limpiar() {
        citas.deleteAll();
    }

    @Test
    void soloUnaDeVariasReservasSimultaneasObtieneLaHora() throws Exception {
        int personas = 6;
        var largada = new CountDownLatch(1);
        var pool = Executors.newFixedThreadPool(personas);
        List<Future<Boolean>> resultados = new ArrayList<>();
        for (int i = 0; i < personas; i++) {
            var datos = new NuevaReserva(1L, 1L, LocalDate.of(2026, 12, 16), LocalTime.of(10, 0),
                    "Persona " + i, "+56912345678", null);
            Callable<Boolean> intento = () -> {
                largada.await();
                try {
                    reservas.reservar(datos);
                    return true;
                } catch (HorarioOcupadoException e) {
                    return false;
                }
            };
            resultados.add(pool.submit(intento));
        }
        largada.countDown();

        int exitosas = 0;
        for (Future<Boolean> r : resultados) {
            if (obtener(r)) {
                exitosas++;
            }
        }
        pool.shutdown();

        assertThat(exitosas).isEqualTo(1);
        assertThat(citas.count()).isEqualTo(1);
    }

    private static boolean obtener(Future<Boolean> f) throws InterruptedException {
        try {
            return f.get();
        } catch (ExecutionException e) {
            throw new AssertionError("Error inesperado al reservar", e.getCause());
        }
    }
}
