package br.edu.unit.unihub.domain.enums;

public enum StatusOportunidade {
    RASCUNHO,
    EM_ANALISE,
    DEVOLVIDA,
    PUBLICADA,
    ENCERRADA;

    public boolean editavelPeloAutor() {
        return this == RASCUNHO || this == DEVOLVIDA || this == PUBLICADA;
    }

    /** Visível aos alunos na busca/recomendações. */
    public boolean publicaParaAlunos() {
        return this == PUBLICADA;
    }
}
