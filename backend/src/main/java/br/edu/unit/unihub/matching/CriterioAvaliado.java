package br.edu.unit.unihub.matching;

/** Avaliação de um critério individual, exposta na tela de detalhes (RNF09). */
public record CriterioAvaliado(
        CriterioCompatibilidade criterio,
        boolean exigido,
        double pesoMaximo,
        double pontosObtidos,
        boolean atendido,
        String detalhe) {
}
