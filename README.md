# CorteYa ✂️

Sistema de reservas online para una barbería: el cliente elige servicio, barbero y hora en menos de un minuto, y el barbero gestiona su agenda y ve las estadísticas del mes desde un panel protegido.

**En línea:** https://cristomunozn.github.io/corteya/
(panel del barbero: `admin` / `barberia123`)

> La web está en **GitHub Pages** y la API Spring Boot en **Render**, con PostgreSQL en **Neon**, todo en planes gratuitos. Las citas de ejemplo del panel se regeneran cada día. Si la API no está configurada, la web funciona en **modo demo**: una copia de las reglas de negocio en el navegador que guarda las reservas en `localStorage`.

![Inicio](docs/capturas/inicio.jpg)

| Reserva en 4 pasos | Vista móvil |
|---|---|
| ![Reservar](docs/capturas/reservar.jpg) | ![Móvil](docs/capturas/movil.jpg) |

| Agenda del día | Estadísticas del mes |
|---|---|
| ![Panel](docs/capturas/panel.jpg) | ![Estadísticas](docs/capturas/estadisticas.jpg) |

## Funcionalidades

**Clientes**
- Catálogo de servicios con precio y duración, y equipo de barberos.
- Reserva guiada en 4 pasos: servicio → barbero → día y hora → datos de contacto.
- Solo se muestran las horas realmente libres según la duración del servicio, el horario de la barbería y las citas ya tomadas.
- Código de reserva de 6 caracteres para consultar o cancelar la cita sin crear cuenta.

**Barbería (panel con login)**
- Agenda del día en columnas por barbero; marcar cada cita como atendida, no asistió o cancelada.
- Estadísticas por mes: reservas, ingresos reales y estimados, cancelaciones, ingresos por servicio y por barbero.

**Reglas de negocio**
- Horario lunes a sábado de 10:00 a 20:00, en bloques de 15 minutos (configurable).
- Reservas con al menos 30 minutos y hasta 30 días de anticipación.
- No se pueden cancelar reservas pasadas ni cambiar el estado de una cita ya cerrada.
- **Sin dobles reservas**, incluso con peticiones simultáneas (ver decisiones técnicas).

## Stack

| Capa | Tecnologías |
|---|---|
| Backend | Java 21, Spring Boot 4, Spring Web MVC, Spring Data JPA (Hibernate), Spring Security, Bean Validation, Flyway, Actuator |
| Base de datos | PostgreSQL 17 (producción / Docker) y H2 en modo PostgreSQL (desarrollo y tests) |
| Frontend | React 19, React Router 7, Vite, Bootstrap 5 + Bootstrap Icons |
| Tests | JUnit 5, MockMvc, AssertJ (backend) · Vitest (frontend) |
| DevOps | Docker multi-stage, Docker Compose, Nginx, GitHub Actions (CI + deploy a GitHub Pages), Render, Neon |

## Arquitectura

```
corteya/
├── backend/                  API REST en Spring Boot
│   └── src/main/java/cl/corteya/
│       ├── dominio/          Entidades JPA: Barbero, Servicio, Cita, EstadoCita
│       ├── repositorio/      Spring Data: consultas JPQL, agregaciones, bloqueo pesimista
│       ├── servicio/         Reglas de negocio: disponibilidad, reservas, panel
│       ├── web/              Controladores REST, DTOs y manejo centralizado de errores
│       └── config/           Seguridad, CORS, propiedades tipadas, reloj, datos demo
│   └── src/main/resources/db/migration/   Migraciones Flyway (esquema + datos iniciales)
├── frontend/                 SPA en React
│   └── src/
│       ├── pages/            Inicio, Reservar, MiReserva, Panel
│       ├── api/              Cliente HTTP + API demo en el navegador
│       └── utils/            Formato de dinero, fechas y estados
├── docker-compose.yml        PostgreSQL + API + web (Nginx)
└── .github/workflows/        CI y deploy de la demo
```

El backend sigue una arquitectura por capas: los controladores solo validan y traducen DTOs, la lógica vive en los servicios y el acceso a datos en los repositorios. El cálculo de horas libres (`CalculoHorario`) es una función pura, sin Spring ni base de datos, y se prueba de forma aislada.

## API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/servicios` | Servicios activos |
| GET | `/api/barberos` | Barberos activos |
| GET | `/api/disponibilidad?barberoId=&servicioId=&fecha=` | Horas libres de un día |
| POST | `/api/reservas` | Crear reserva (devuelve el código) |
| GET | `/api/reservas/{codigo}` | Consultar reserva |
| POST | `/api/reservas/{codigo}/cancelar` | Cancelar reserva |
| GET | `/api/admin/agenda?fecha=` | Agenda del día 🔒 |
| PATCH | `/api/admin/citas/{id}` | Cambiar estado de una cita 🔒 |
| GET | `/api/admin/estadisticas?mes=yyyy-MM` | Estadísticas del mes 🔒 |

🔒 requiere HTTP Basic. Los errores siempre responden JSON `{ "error": "...", "campos": { ... } }` con 400, 401, 404 o 409.

## Ejecutar en local

**Requisitos:** JDK 21 y Node.js 22 o superior.

```bash
# API en http://localhost:8080 (H2 en memoria, sin instalar nada más)
cd backend
./mvnw spring-boot:run

# Con citas de ejemplo para ver el panel con datos
CORTEYA_DEMO=true ./mvnw spring-boot:run
```

```bash
# Web en http://localhost:5173
cd frontend
npm install
npm run dev
```

Para probar solo el frontend sin la API: `VITE_DEMO=true npm run dev`.

### Con Docker

```bash
docker compose up --build
```

- Web: http://localhost:8081
- API: http://localhost:8080/api
- Contraseña del panel: `barberia123`, o la que definas en `CORTEYA_ADMIN_PASSWORD`.

### Variables de entorno

| Variable | Por defecto | Uso |
|---|---|---|
| `SPRING_PROFILES_ACTIVE` | — | `postgres` para usar PostgreSQL |
| `DATABASE_URL` / `DATABASE_USER` / `DATABASE_PASSWORD` | `jdbc:postgresql://localhost:5432/corteya` / `corteya` / `corteya` | Conexión con el perfil `postgres` |
| `CORTEYA_ADMIN_USUARIO` / `CORTEYA_ADMIN_PASSWORD` | `admin` / `barberia123` | Credenciales del panel |
| `CORTEYA_CORS_ORIGENES` | `http://localhost:5173` | Orígenes permitidos, separados por coma |
| `CORTEYA_DEMO` | `false` | Genera citas de ejemplo y las regenera cada día |
| `PORT` | `8080` | Puerto HTTP (Render lo asigna solo) |
| `DATABASE_POOL` | `5` | Máximo de conexiones a PostgreSQL |
| `VITE_API_URL` | `http://localhost:8080/api` | URL de la API para el frontend |

## Despliegue gratuito (Render + Neon + GitHub Pages)

1. **Base de datos en [Neon](https://neon.tech)** (plan Free): crea un proyecto en la región *AWS US East 1* y copia los datos de conexión **directa** (sin `-pooler`; Flyway usa bloqueos que el pooler no admite). Con la cadena `postgresql://USUARIO:CLAVE@HOST/BASE?sslmode=require`:
   - `DATABASE_URL` = `jdbc:postgresql://HOST/BASE?sslmode=require`
   - `DATABASE_USER` = `USUARIO`
   - `DATABASE_PASSWORD` = `CLAVE`
2. **API en [Render](https://render.com)** (plan Free): *New → Blueprint*, elige este repositorio y Render lee [`render.yaml`](render.yaml). Pega las tres variables de Neon cuando las pida. Flyway crea el esquema en el primer arranque. Comprueba `https://<servicio>.onrender.com/api/servicios`.
3. **Web en GitHub Pages:** en *Settings → Secrets and variables → Actions → Variables*, crea `API_URL` = `https://<servicio>.onrender.com/api` y vuelve a ejecutar el workflow *Web (GitHub Pages)*. Sin esa variable la web se publica en modo demo.

Notas del plan gratuito:
- Render duerme el servidor tras 15 minutos sin tráfico y despertarlo tarda cerca de un minuto; mientras tanto la web muestra un aviso. El workflow [`mantener-activa.yml`](.github/workflows/mantener-activa.yml) lo despierta cada 10 minutos de 08:00 a 24:00 (hora de Chile) llamando a `/actuator/health/liveness`, que no consulta la base, así Neon se puede suspender y no gasta horas de cómputo. GitHub pausa los workflows programados tras 60 días sin actividad en el repo.
- El health check de Render usa el mismo endpoint, por la misma razón.
- La JVM está ajustada a los 512 MB del plan (`MaxRAMPercentage`, Serial GC) y el pool de conexiones suelta las inactivas.

## Tests

```bash
cd backend && ./mvnw test      # 25 tests: dominio, cálculo de horarios, API, seguridad y concurrencia
cd frontend && npm test        # 11 tests de las reglas del modo demo
```

La CI de GitHub Actions ejecuta:
- Los tests del backend contra **H2 y contra PostgreSQL real**.
- Los tests y el build del frontend.
- Una prueba de humo con `docker compose`: espera el health check y llama a la API directamente y a través de Nginx.

## Decisiones técnicas

- **Dobles reservas.** Al reservar, se bloquea la fila del barbero con `SELECT … FOR UPDATE` (`@Lock(PESSIMISTIC_WRITE)`) antes de comprobar el choque de horario. Dos reservas simultáneas para el mismo barbero se ejecutan en orden y la segunda recibe un `409 Conflict`. `ReservaConcurrenteTest` lanza 6 hilos sobre la misma hora y comprueba que solo uno lo consigue.
- **Fechas.** La zona horaria de la barbería (`America/Santiago`) se configura y el "ahora" se obtiene de un `Clock` inyectado, así los tests usan una fecha fija y no dependen del día en que se ejecutan.
- **Esquema versionado.** Flyway crea el esquema e inserta los datos iniciales, e Hibernate solo valida (`ddl-auto=validate`), así el esquema nunca cambia sin una migración.
- **Seguridad.** La API es stateless con HTTP Basic y contraseñas en BCrypt. Un 401 responde JSON sin la cabecera `WWW-Authenticate`, para que el navegador no muestre su propio diálogo de login. Las rutas públicas y las de `/api/admin/**` están separadas.
- **Modo demo.** Para publicar la demo en GitHub Pages (sitio estático), el frontend incluye una implementación de la API que replica las mismas reglas que el backend y guarda las reservas en `localStorage`.

## Autor

**Cristóbal Muñoz Neira** · [GitHub](https://github.com/cristomunozn) · [Portafolio](https://cristomunozn.github.io/portafolio/)
