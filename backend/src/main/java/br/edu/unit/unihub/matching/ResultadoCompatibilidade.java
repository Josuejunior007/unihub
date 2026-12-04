package br.edu.unit.unihub.matching;

import br.edu.unit.unihub.domain.enums.FaixaCompatibilidade;

import java.util.List;

/** Resultado do motor de compatibilidade. */
public record ResultadoCompatibilidade(
        double percentual,
        FaixaCompatibilidade faixa,
        List<CriterioAvaliado> criterios) {

    public ResultadoCompatibilidade {
        criterios = criterios == null ? List.of() : List.copyOf(criterios);
    }
}
