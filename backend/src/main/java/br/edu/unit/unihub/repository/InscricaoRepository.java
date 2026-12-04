package br.edu.unit.unihub.repository;

import br.edu.unit.unihub.domain.Inscricao;
import br.edu.unit.unihub.domain.enums.StatusInscricao;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface InscricaoRepository extends JpaRepository<Inscricao, UUID> {

    boolean existsByAlunoIdAndOportunidadeIdAndStatusNot(UUID alunoId, UUID oportunidadeId, StatusInscricao status);

    List<Inscricao> findByAlunoIdOrderByCriadoEmDesc(UUID alunoId);

    List<Inscricao> findByOportunidadeIdAndStatusNotOrderByCriadoEmAsc(UUID oportunidadeId, StatusInscricao status);

    List<Inscricao> findByOportunidadeIdOrderByCriadoEmAsc(UUID oportunidadeId);

    long countByStatus(StatusInscricao status);

    long countByStatusIn(Collection<StatusInscricao> status);

    long countByOportunidadeId(UUID oportunidadeId);

    Optional<Inscricao> findFirstByAlunoIdAndOportunidadeIdAndStatusNotOrderByCriadoEmDesc(
            UUID alunoId, UUID oportunidadeId, StatusInscricao status);

    @Query("""
            select i.oportunidade.tipo, count(i)
            from Inscricao i
            where i.status <> br.edu.unit.unihub.domain.enums.StatusInscricao.CANCELADA
            group by i.oportunidade.tipo
            """)
    List<Object[]> contarInscricoesPorTipo();
}
