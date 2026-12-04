package br.edu.unit.unihub.domain.enums;

public enum StatusInscricao {
    ENVIADA,
    EM_ANALISE,
    SELECIONADO,
    NAO_SELECIONADO,
    CANCELADA;

    public boolean ativa() {
        return this == ENVIADA || this == EM_ANALISE;
    }

    public boolean resultadoHomologado() {
        return this == SELECIONADO || this == NAO_SELECIONADO;
    }
}
