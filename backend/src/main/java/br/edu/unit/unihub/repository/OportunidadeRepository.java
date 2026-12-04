package br.edu.unit.unihub.repository;

import br.edu.unit.unihub.domain.Oportunidade;
import br.edu.unit.unihub.domain.enums.Curso;
import br.edu.unit.unihub.domain.enums.StatusOportunidade;
import br.edu.unit.unihub.domain.enums.TipoOportunidade;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface OportunidadeRepository extends JpaRepository<Oportunidade, UUID> {

    @Query("""
            select o from Oportunidade o
            where o.status = br.edu.unit.unihub.domain.enums.StatusOportunidade.PUBLICADA
              and (:tipo is null or o.tipo = :tipo)
              and (:curso is null or :curso member of o.cursosElegiveis)
              and (:prazoAte is null or o.prazoInscricao <= :prazoAte)
              and (:q is null or lower(o.titulo) like :qLike or lower(o.descricao) like :qLike)
            order by o.publicadoEm desc
            """)
    Page<Oportunidade> buscarPublicadas(@Param("tipo") TipoOportunidade tipo,
                                        @Param("curso") Curso curso,
                                        @Param("q") String q,
                                        @Param("qLike") String qLike,
                                        @Param("prazoAte") LocalDate prazoAte,
                                        Pageable pageable);

    @Query("""
            select o from Oportunidade o
            where o.status = br.edu.unit.unihub.domain.enums.StatusOportunidade.PUBLICADA
              and o.prazoInscricao >= :hoje
            order by o.publicadoEm desc
            """)
    List<Oportunidade> publicadasAbertas(@Param("hoje") LocalDate hoje);

    List<Oportunidade> findByStatusOrderByCriadoEmAsc(StatusOportunidade status);

    List<Oportunidade> findByStatusInOrderByCriadoEmAsc(Collection<StatusOportunidade> status);

    List<Oportunidade> findByResponsavelIdOrderByCriadoEmDesc(UUID responsavelId);

    Optional<Oportunidade> findByIdAndResponsavelId(UUID id, UUID responsavelId);

    List<Oportunidade> findByStatusAndPrazoInscricaoBefore(StatusOportunidade status, LocalDate data);

    long countByStatus(StatusOportunidade status);

    long countByStatusIn(Collection<StatusOportunidade> status);
}
