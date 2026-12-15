package cl.corteya.dominio;

import cl.corteya.excepcion.ReglaNegocioException;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import java.time.LocalDateTime;

/** Una reserva de un cliente con un barbero para un servicio. */
@Entity
public class Cita {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** Código corto que recibe el cliente para consultar o cancelar su reserva. */
    @Column(nullable = false, unique = true, length = 12)
    private String codigo;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "barbero_id")
    private Barbero barbero;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "servicio_id")
    private Servicio servicio;

    @Column(name = "cliente_nombre", nullable = false, length = 80)
    private String clienteNombre;

    @Column(name = "cliente_telefono", nullable = false, length = 20)
    private String clienteTelefono;

    @Column(name = "cliente_email", length = 120)
    private String clienteEmail;

    @Column(nullable = false)
    private LocalDateTime inicio;

    @Column(nullable = false)
    private LocalDateTime fin;

    /** Precio al momento de reservar (si el servicio sube de precio, la cita mantiene el suyo). */
    @Column(nullable = false)
    private int precio;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 12)
    private EstadoCita estado;

    @Column(name = "creada_en", nullable = false)
    private LocalDateTime creadaEn;

    protected Cita() {
        // requerido por JPA
    }

    public Cita(String codigo, Barbero barbero, Servicio servicio, Cliente cliente, LocalDateTime inicio, LocalDateTime creadaEn) {
        this.codigo = codigo;
        this.barbero = barbero;
        this.servicio = servicio;
        this.clienteNombre = cliente.nombre();
        this.clienteTelefono = cliente.telefono();
        this.clienteEmail = cliente.email();
        this.inicio = inicio;
        this.fin = inicio.plusMinutes(servicio.getDuracionMinutos());
        this.precio = servicio.getPrecio();
        this.estado = EstadoCita.CONFIRMADA;
        this.creadaEn = creadaEn;
    }

    /** Solo una cita confirmada puede pasar a otro estado; los estados finales no se modifican. */
    public void cambiarEstado(EstadoCita nuevo) {
        if (nuevo == estado) {
            return;
        }
        if (estado != EstadoCita.CONFIRMADA) {
            throw new ReglaNegocioException("La cita ya está " + estado.name().toLowerCase().replace('_', ' ') + " y no se puede modificar");
        }
        if (nuevo == EstadoCita.CONFIRMADA) {
            throw new ReglaNegocioException("Estado no válido");
        }
        this.estado = nuevo;
    }

    public record Cliente(String nombre, String telefono, String email) {
    }

    public Long getId() {
        return id;
    }

    public String getCodigo() {
        return codigo;
    }

    public Barbero getBarbero() {
        return barbero;
    }

    public Servicio getServicio() {
        return servicio;
    }

    public String getClienteNombre() {
        return clienteNombre;
    }

    public String getClienteTelefono() {
        return clienteTelefono;
    }

    public String getClienteEmail() {
        return clienteEmail;
    }

    public LocalDateTime getInicio() {
        return inicio;
    }

    public LocalDateTime getFin() {
        return fin;
    }

    public int getPrecio() {
        return precio;
    }

    public EstadoCita getEstado() {
        return estado;
    }

    public LocalDateTime getCreadaEn() {
        return creadaEn;
    }
}
