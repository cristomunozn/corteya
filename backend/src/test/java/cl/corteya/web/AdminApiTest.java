package cl.corteya.web;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.httpBasic;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import cl.corteya.RelojDePrueba;
import com.jayway.jsonpath.JsonPath;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.test.web.servlet.request.RequestPostProcessor;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@Import(RelojDePrueba.class)
class AdminApiTest {

    static final RequestPostProcessor ADMIN = httpBasic("admin", "barberia123");

    @Autowired
    MockMvc mvc;

    /** Crea una reserva y devuelve el id interno de la cita (lo busca en la agenda). */
    long reservar(long barbero, long servicio, String hora) throws Exception {
        mvc.perform(post("/api/reservas").contentType(MediaType.APPLICATION_JSON).content("""
                {"barberoId": %d, "servicioId": %d, "fecha": "2026-12-16", "hora": "%s",
                 "nombre": "Cliente %s", "telefono": "+56912345678"}
                """.formatted(barbero, servicio, hora, hora))).andExpect(status().isCreated());
        String agenda = mvc.perform(get("/api/admin/agenda").param("fecha", "2026-12-16").with(ADMIN))
                .andReturn().getResponse().getContentAsString();
        List<Number> ids = JsonPath.read(agenda, "$[?(@.inicio == '2026-12-16T%s:00')].id".formatted(hora));
        return ids.get(0).longValue();
    }

    ResultActions cambiarEstado(long id, String estado) throws Exception {
        return mvc.perform(patch("/api/admin/citas/" + id).with(ADMIN)
                .contentType(MediaType.APPLICATION_JSON).content("{\"estado\": \"" + estado + "\"}"));
    }

    @Test
    void elPanelExigeCredencialesSinMostrarLaVentanaDelNavegador() throws Exception {
        mvc.perform(get("/api/admin/agenda").param("fecha", "2026-12-16"))
                .andExpect(status().isUnauthorized())
                .andExpect(header().doesNotExist("WWW-Authenticate"))
                .andExpect(jsonPath("$.error").value("Usuario o contraseña incorrectos"));
        mvc.perform(get("/api/admin/sesion").with(httpBasic("admin", "otra")))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/admin/sesion").with(ADMIN))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.usuario").value("admin"));
    }

    @Test
    void laAgendaMuestraLasCitasDelDiaOrdenadasConDatosDelCliente() throws Exception {
        reservar(2, 1, "15:00");
        reservar(1, 2, "10:00");

        mvc.perform(get("/api/admin/agenda").param("fecha", "2026-12-16").with(ADMIN))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].inicio").value("2026-12-16T10:00:00"))
                .andExpect(jsonPath("$[0].servicio").value("Corte + barba"))
                .andExpect(jsonPath("$[0].clienteTelefono").value("+56912345678"))
                .andExpect(jsonPath("$[1].barbero").value("Diego Fuentes"));
    }

    @Test
    void cambiaElEstadoDeUnaCitaRespetandoLasReglas() throws Exception {
        long id = reservar(1, 1, "11:00");

        cambiarEstado(id, "ATENDIDA").andExpect(status().isOk()).andExpect(jsonPath("$.estado").value("ATENDIDA"));
        cambiarEstado(id, "CANCELADA").andExpect(status().isBadRequest());
        cambiarEstado(id, "INVENTADO").andExpect(status().isBadRequest());
        cambiarEstado(999_999, "ATENDIDA").andExpect(status().isNotFound());
    }

    @Test
    void calculaLasEstadisticasDelMes() throws Exception {
        long atendida = reservar(1, 1, "10:00");   // Corte clásico 10.000
        reservar(1, 2, "11:00");                    // Corte + barba 16.000 (confirmada)
        long cancelada = reservar(2, 1, "12:00");   // Corte clásico, cancelada
        cambiarEstado(atendida, "ATENDIDA");
        cambiarEstado(cancelada, "CANCELADA");

        mvc.perform(get("/api/admin/estadisticas").param("mes", "2026-12").with(ADMIN))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.mes").value("2026-12"))
                .andExpect(jsonPath("$.reservas").value(2))
                .andExpect(jsonPath("$.atendidas").value(1))
                .andExpect(jsonPath("$.confirmadas").value(1))
                .andExpect(jsonPath("$.canceladas").value(1))
                .andExpect(jsonPath("$.ingresos").value(10000))
                .andExpect(jsonPath("$.ingresosEstimados").value(26000))
                .andExpect(jsonPath("$.porServicio", hasSize(2)))
                .andExpect(jsonPath("$.porBarbero[0].nombre").value("Matías Rojas"))
                .andExpect(jsonPath("$.porBarbero[0].cantidad").value(2))
                .andExpect(jsonPath("$.porBarbero[0].ingresos").value(26000));
    }
}
