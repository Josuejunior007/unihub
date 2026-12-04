package br.edu.unit.unihub.web.dto;

import br.edu.unit.unihub.domain.Oportunidade;
import br.edu.unit.unihub.domain.enums.StatusOportunidade;
import br.edu.unit.unihub.domain.enums.TipoOportunidade;

import java.time.LocalDate;
import java.util.LinkedHashSet;
import java.util.UUID;

/**
 * Visão normalizada de uma vaga, usada tanto para a versão corrente quanto para
 * a versão homologada (snapshot, RN12).
 */
public record VisaoVaga(
        UUID id,
        TipoOportunidade tipo,
        String titulo,
        String descricao,
        OportunidadeDtos.RequisitosDto requisitos,
        int vagas,
        LocalDate prazoInscricao,
        String editalUrl,
        String orientacoesCandidaturaExterna,
        StatusOportunidade status,
        String responsavelNome,
        String parecerCopex,
        boolean versaoHomologada) {

    public static VisaoVaga de(Oportunidade vaga, String responsavelNome) {
        return new VisaoVaga(
                vaga.getId(),
                vaga.getTipo(),
                vaga.getTitulo(),
                vaga.getDescricao(),
                new OportunidadeDtos.RequisitosDto(
                        new LinkedHashSet<>(vaga.getCursosElegiveis()),
                        new LinkedHashSet<>(vaga.getHabilidadesExigidas()),
                        new LinkedHashSet<>(vaga.getAreasEixos()),
                        vaga.getPeriodoMin(),
                        vaga.getPeriodoMax(),
                        new LinkedHashSet<>(vaga.getHorariosExigidos()),
                        new LinkedHashSet<>(vaga.getExperienciasExigidas())),
                vaga.getVagas(),
                vaga.getPrazoInscricao(),
                vaga.getEditalUrl(),
                vaga.getOrientacoesCandidaturaExterna(),
                vaga.getStatus(),
                responsavelNome,
                vaga.getParecerCopex(),
                false);
    }

    public boolean encerrada() {
        return status == StatusOportunidade.ENCERRADA;
    }

    public boolean aceitaInscricao() {
        return tipo.aceitaInscricaoNoUnihub()
                && status == StatusOportunidade.PUBLICADA
                && !prazoInscricao.isBefore(LocalDate.now());
    }

    public boolean encerramentoIminente() {
        return aceitaInscricao() && !prazoInscricao.isAfter(LocalDate.now().plusDays(3));
    }
}
