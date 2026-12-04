package br.edu.unit.unihub.domain.enums;

public enum TipoOportunidade {
    INICIACAO_CIENTIFICA("Iniciação Científica"),
    PROJETO_EXTENSAO("Projeto de Extensão"),
    PROJETO_INTEGRADO("Projeto Integrado"),
    MONITORIA("Monitoria"),
    CARREIRA("Estágio ou emprego (Carreiras)");

    private final String rotulo;

    TipoOportunidade(String rotulo) {
        this.rotulo = rotulo;
    }

    public String getRotulo() {
        return rotulo;
    }

    public boolean aceitaInscricaoNoUnihub() {
        return this != CARREIRA;
    }
}
