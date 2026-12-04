package br.edu.unit.unihub.domain;

import br.edu.unit.unihub.domain.enums.AreaInteresse;
import br.edu.unit.unihub.domain.enums.Curso;
import br.edu.unit.unihub.domain.enums.Experiencia;
import br.edu.unit.unihub.domain.enums.SlotHorario;
import br.edu.unit.unihub.domain.enums.Turno;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "perfis_aluno",
        uniqueConstraints = @UniqueConstraint(name = "uk_perfis_aluno_usuario", columnNames = "usuario_id"))
@Getter
@Setter
@NoArgsConstructor
public class PerfilAluno {

    @Id
    @GeneratedValue
    private UUID id;

    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private Curso curso;

    @Column(nullable = false)
    private int periodo;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private Turno turno;

    @Column(name = "email_contato", length = 180)
    private String emailContato;

    @ElementCollection
    @CollectionTable(name = "perfil_habilidades", joinColumns = @JoinColumn(name = "perfil_id"))
    @Column(name = "valor", nullable = false, length = 60)
    private Set<String> habilidades = new LinkedHashSet<>();

    @ElementCollection
    @CollectionTable(name = "perfil_areas", joinColumns = @JoinColumn(name = "perfil_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "valor", nullable = false, length = 40)
    private Set<AreaInteresse> areasInteresse = new LinkedHashSet<>();

    @ElementCollection
    @CollectionTable(name = "perfil_horarios", joinColumns = @JoinColumn(name = "perfil_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "valor", nullable = false, length = 20)
    private Set<SlotHorario> horariosDisponiveis = new LinkedHashSet<>();

    @ElementCollection
    @CollectionTable(name = "perfil_experiencias", joinColumns = @JoinColumn(name = "perfil_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "valor", nullable = false, length = 40)
    private Set<Experiencia> experiencias = new LinkedHashSet<>();

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    @PrePersist
    @PreUpdate
    void atualizarTimestamp() {
        atualizadoEm = Instant.now();
    }
}
