package br.edu.unit.unihub.domain;

import br.edu.unit.unihub.domain.enums.AreaInteresse;
import br.edu.unit.unihub.domain.enums.Curso;
import br.edu.unit.unihub.domain.enums.Experiencia;
import br.edu.unit.unihub.domain.enums.SlotHorario;
import br.edu.unit.unihub.domain.enums.StatusOportunidade;
import br.edu.unit.unihub.domain.enums.TipoOportunidade;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.Index;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "oportunidades", indexes = {
        @Index(name = "idx_oportunidades_status_prazo", columnList = "status,prazo_inscricao"),
        @Index(name = "idx_oportunidades_responsavel", columnList = "responsavel_id")
})
@Getter
@Setter
@NoArgsConstructor
public class Oportunidade {

    @Id
    @GeneratedValue
    private UUID id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private TipoOportunidade tipo;

    @Column(nullable = false, length = 160)
    private String titulo;

    @Column(nullable = false, length = 4000)
    private String descricao;

    @Column(name = "periodo_min")
    private Integer periodoMin;

    @Column(name = "periodo_max")
    private Integer periodoMax;

    @Column(nullable = false)
    private int vagas;

    @Column(name = "prazo_inscricao", nullable = false)
    private LocalDate prazoInscricao;

    @Column(name = "edital_url", length = 500)
    private String editalUrl;

    @Column(name = "orientacoes_candidatura_externa", length = 4000)
    private String orientacoesCandidaturaExterna;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private StatusOportunidade status;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "responsavel_id", nullable = false)
    private Usuario responsavel;

    @Column(name = "parecer_copex", length = 2000)
    private String parecerCopex;

    /** JSON da última versão homologada pelo COPEX (RN12). */
    @Column(name = "versao_homologada", length = 8000)
    private String versaoHomologada;

    @Column(name = "criado_em", nullable = false)
    private Instant criadoEm;

    @Column(name = "atualizado_em", nullable = false)
    private Instant atualizadoEm;

    @Column(name = "publicado_em")
    private Instant publicadoEm;

    @Column(name = "encerrado_em")
    private Instant encerradoEm;

    @ElementCollection
    @CollectionTable(name = "oportunidade_cursos", joinColumns = @JoinColumn(name = "oportunidade_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "valor", nullable = false, length = 40)
    private Set<Curso> cursosElegiveis = new LinkedHashSet<>();

    @ElementCollection
    @CollectionTable(name = "oportunidade_habilidades", joinColumns = @JoinColumn(name = "oportunidade_id"))
    @Column(name = "valor", nullable = false, length = 60)
    private Set<String> habilidadesExigidas = new LinkedHashSet<>();

    @ElementCollection
    @CollectionTable(name = "oportunidade_areas", joinColumns = @JoinColumn(name = "oportunidade_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "valor", nullable = false, length = 40)
    private Set<AreaInteresse> areasEixos = new LinkedHashSet<>();

    @ElementCollection
    @CollectionTable(name = "oportunidade_horarios", joinColumns = @JoinColumn(name = "oportunidade_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "valor", nullable = false, length = 20)
    private Set<SlotHorario> horariosExigidos = new LinkedHashSet<>();

    @ElementCollection
    @CollectionTable(name = "oportunidade_experiencias", joinColumns = @JoinColumn(name = "oportunidade_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "valor", nullable = false, length = 40)
    private Set<Experiencia> experienciasExigidas = new LinkedHashSet<>();

    @PrePersist
    void prePersist() {
        Instant agora = Instant.now();
        if (criadoEm == null) {
            criadoEm = agora;
        }
        atualizadoEm = agora;
    }

    @PreUpdate
    void preUpdate() {
        atualizadoEm = Instant.now();
    }

    public boolean prazoEncerrado() {
        return prazoInscricao.isBefore(LocalDate.now());
    }

    public boolean aceitaInscricao() {
        return tipo.aceitaInscricaoNoUnihub()
                && status.publicaParaAlunos()
                && !prazoEncerrado();
    }
}
