package cl.corteya.web;

import static org.hamcrest.Matchers.hasSize;
import static org.hamcrest.Matchers.matchesPattern;
import static org.hamcrest.Matchers.not;
import static org.hamcrest.Matchers.hasItem;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import cl.corteya.RelojDePrueba;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.ResultActions;
import org.springframework.transaction.annotation.Transactional;

/** Ahora es martes 15/12/2026 11:05 (ver RelojDePrueba). Cada test se revierte al terminar. */
@SpringBootTest
@AutoConfigureMockMvc
@Transactional
@Import(RelojDePrueba.class)
class ReservaApiTest {

    // Ids de los datos iniciales (V2__datos_iniciales.sql)
    static final long MATIAS = 1, DIEGO = 2;
    static final long CORTE = 1, CORTE_Y_BARBA = 2;
    static final String MANANA = "2026-12-16";

    @Autowired
    MockMvc mvc;

    ResultActions reservar(long barbero, long servicio, String fecha, String hora) throws Exception {
        return reservar("""
                {"barberoId": %d, "servicioId": %d, "fecha": "%s", "hora": "%s",
                 "nombre": "Juan Pérez", "telefono": "+56 9 1234 5678", "email": "Juan@Correo.cl"}
                """.formatted(barbero, servicio, fecha, hora));
    }

    ResultActions reservar(String json) throws Exception {
        return mvc.perform(post("/api/reservas").contentType(MediaType.APPLICATION_JSON).content(json));
    }

    ResultActions disponibilidad(long barbero, long servicio, String fecha) throws Exception {
        return mvc.perform(get("/api/disponibilidad")
                .param("barberoId", String.valueOf(barbero))
                .param("servicioId", String.valueOf(servicio))
                .param("fecha", fecha));
    }

    @Test
    void listaServiciosDelMasBaratoAlMasCaroYBarberosPorNombre() throws Exception {
        mvc.perform(get("/api/servicios"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(5)))
                .andExpect(jsonPath("$[0].nombre").value("Perfilado de barba"))
                .andExpect(jsonPath("$[0].precio").value(7000));
        mvc.perform(get("/api/barberos"))
                .andExpect(jsonPath("$[0].nombre").value("Diego Fuentes"))
                .andExpect(jsonPath("$", hasSize(3)));
    }

    @Test
    void ofreceHorasCada15MinutosDuranteElHorarioDeAtencion() throws Exception {
        disponibilidad(MATIAS, CORTE, MANANA)
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.abierto").value(true))
                .andExpect(jsonPath("$.horas", hasSize(39)))
                .andExpect(jsonPath("$.horas[0]").value("10:00"))
                .andExpect(jsonPath("$.horas[38]").value("19:30"));
    }

    @Test
    void hoySoloOfreceHorasConAlMenos30MinutosDeAnticipacion() throws Exception {
        disponibilidad(MATIAS, CORTE, "2026-12-15").andExpect(jsonPath("$.horas[0]").value("11:45"));
    }

    @Test
    void losDomingosYLasFechasPasadasNoSePuedenReservar() throws Exception {
        disponibilidad(MATIAS, CORTE, "2026-12-20")
                .andExpect(jsonPath("$.abierto").value(false))
                .andExpect(jsonPath("$.motivo").value("La barbería no atiende ese día"))
                .andExpect(jsonPath("$.horas", hasSize(0)));
        disponibilidad(MATIAS, CORTE, "2026-12-14").andExpect(jsonPath("$.motivo").value("Esa fecha ya pasó"));
        disponibilidad(MATIAS, CORTE, "2027-02-01").andExpect(jsonPath("$.abierto").value(false));
    }

    @Test
    void creaUnaReservaConCodigoYCalculaElFin() throws Exception {
        reservar(MATIAS, CORTE_Y_BARBA, MANANA, "10:00")
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.codigo").value(matchesPattern("^[A-HJ-NP-Z2-9]{6}$")))
                .andExpect(jsonPath("$.estado").value("CONFIRMADA"))
                .andExpect(jsonPath("$.barbero").value("Matías Rojas"))
                .andExpect(jsonPath("$.inicio").value("2026-12-16T10:00:00"))
                .andExpect(jsonPath("$.fin").value("2026-12-16T11:00:00"))
                .andExpect(jsonPath("$.precio").value(16000));
    }

    @Test
    void unaHoraReservadaDejaDeEstarDisponibleTambienParaServiciosQueSeCruzan() throws Exception {
        reservar(MATIAS, CORTE, MANANA, "10:00").andExpect(status().isCreated());

        disponibilidad(MATIAS, CORTE, MANANA).andExpect(jsonPath("$.horas", not(hasItem("10:00"))));
        // Un corte + barba (60 min) a las 10:15 chocaría con la cita de 10:00 a 10:30
        disponibilidad(MATIAS, CORTE_Y_BARBA, MANANA).andExpect(jsonPath("$.horas[0]").value("10:30"));
        // Otro barbero sigue libre a esa hora
        disponibilidad(DIEGO, CORTE, MANANA).andExpect(jsonPath("$.horas[0]").value("10:00"));
    }

    @Test
    void noPermiteDosReservasQueSeCruzan() throws Exception {
        reservar(MATIAS, CORTE, MANANA, "10:00").andExpect(status().isCreated());

        reservar(MATIAS, CORTE, MANANA, "10:00")
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.error").value("La hora elegida ya no está disponible. Por favor elige otra."));
        reservar(MATIAS, CORTE_Y_BARBA, MANANA, "09:45").andExpect(status().isConflict());
        reservar(MATIAS, CORTE, MANANA, "10:15").andExpect(status().isConflict());
        reservar(DIEGO, CORTE, MANANA, "10:00").andExpect(status().isCreated());
    }

    @Test
    void rechazaHorasFueraDeLaGrillaODiasCerrados() throws Exception {
        reservar(MATIAS, CORTE, MANANA, "10:05").andExpect(status().isConflict());
        reservar(MATIAS, CORTE, "2026-12-20", "10:00")
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("La barbería no atiende ese día"));
    }

    @Test
    void validaLosDatosDelCliente() throws Exception {
        reservar("""
                {"barberoId": 1, "servicioId": 1, "fecha": "2026-12-16", "hora": "10:00",
                 "nombre": " ", "telefono": "abc", "email": "no-es-correo"}
                """)
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Revisa los datos ingresados"))
                .andExpect(jsonPath("$.campos.nombre").value("escribe tu nombre"))
                .andExpect(jsonPath("$.campos.telefono").exists())
                .andExpect(jsonPath("$.campos.email").value("escribe un correo válido"));
    }

    @Test
    void respondeConErroresClarosAntePeticionesInvalidas() throws Exception {
        reservar("{ esto no es json").andExpect(status().isBadRequest());
        reservar(99, CORTE, MANANA, "10:00")
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("Barbero no encontrado"));
        mvc.perform(get("/api/disponibilidad").param("barberoId", "1").param("servicioId", "1").param("fecha", "mañana"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void elClienteConsultaYCancelaSuReservaConElCodigo() throws Exception {
        String respuesta = reservar(MATIAS, CORTE, MANANA, "12:00").andReturn().getResponse().getContentAsString();
        String codigo = JsonPath.read(respuesta, "$.codigo");

        mvc.perform(get("/api/reservas/" + codigo.toLowerCase()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cliente").value("Juan Pérez"))
                .andExpect(jsonPath("$.servicio").value("Corte clásico"));

        mvc.perform(post("/api/reservas/" + codigo + "/cancelar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("CANCELADA"));

        // La hora vuelve a quedar libre y no se puede cancelar dos veces
        disponibilidad(MATIAS, CORTE, MANANA).andExpect(jsonPath("$.horas", hasItem("12:00")));
        mvc.perform(post("/api/reservas/" + codigo + "/cancelar")).andExpect(status().isBadRequest());
    }

    @Test
    void unCodigoInexistenteResponde404() throws Exception {
        mvc.perform(get("/api/reservas/ZZZZZZ"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.error").value("No encontramos una reserva con ese código"));
    }
}
