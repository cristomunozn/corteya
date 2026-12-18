package cl.corteya.repositorio;

import cl.corteya.dominio.Cita;
import cl.corteya.dominio.EstadoCita;
import cl.corteya.web.dto.TotalPorNombre;
import java.time.LocalDateTime;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CitaRepositorio extends JpaRepository<Cita, Long> {

    Optional<Cita> findByCodigo(String codigo);

    boolean existsByCodigo(String codigo);

    /** Fecha de la cita creada más recientemente, o null si no hay citas. */
    @Query("select max(c.creadaEn) from Cita c")
    LocalDateTime ultimaCreacion();

    /** Citas de un barbero que se cruzan con el intervalo [desde, hasta) y ocupan horario. */
    @Query("""
            select c from Cita c
            where c.barbero.id = :barberoId
              and c.estado <> :cancelada
              and c.inicio < :hasta and c.fin > :desde
            """)
    List<Cita> ocupadas(@Param("barberoId") Long barberoId,
                        @Param("desde") LocalDateTime desde,
                        @Param("hasta") LocalDateTime hasta,
                        @Param("cancelada") EstadoCita cancelada);

    /** Citas que empiezan en [desde, hasta), con barbero y servicio cargados en una sola consulta. */
    @Query("""
            select c from Cita c
            join fetch c.barbero
            join fetch c.servicio
            where c.inicio >= :desde and c.inicio < :hasta
            order by c.inicio, c.barbero.nombre
            """)
    List<Cita> conDetalleEntre(@Param("desde") LocalDateTime desde, @Param("hasta") LocalDateTime hasta);

    @Query("""
            select c.estado, count(c), coalesce(sum(c.precio), 0) from Cita c
            where c.inicio >= :desde and c.inicio < :hasta
            group by c.estado
            """)
    List<Object[]> resumenPorEstado(@Param("desde") LocalDateTime desde, @Param("hasta") LocalDateTime hasta);

    @Query("""
            select new cl.corteya.web.dto.TotalPorNombre(c.servicio.nombre, count(c), sum(c.precio))
            from Cita c
            where c.inicio >= :desde and c.inicio < :hasta and c.estado in :estados
            group by c.servicio.nombre
            order by count(c) desc, c.servicio.nombre
            """)
    List<TotalPorNombre> totalesPorServicio(@Param("desde") LocalDateTime desde,
                                            @Param("hasta") LocalDateTime hasta,
                                            @Param("estados") Collection<EstadoCita> estados);

    @Query("""
            select new cl.corteya.web.dto.TotalPorNombre(c.barbero.nombre, count(c), sum(c.precio))
            from Cita c
            where c.inicio >= :desde and c.inicio < :hasta and c.estado in :estados
            group by c.barbero.nombre
            order by count(c) desc, c.barbero.nombre
            """)
    List<TotalPorNombre> totalesPorBarbero(@Param("desde") LocalDateTime desde,
                                           @Param("hasta") LocalDateTime hasta,
                                           @Param("estados") Collection<EstadoCita> estados);
}
