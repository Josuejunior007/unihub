package br.edu.unit.unihub.domain.enums;

public enum Experiencia {
    INICIACAO_CIENTIFICA("Iniciação Científica"),
    PROJETO_EXTENSAO("Projeto de Extensão"),
    MONITORIA("Monitoria"),
    ESTAGIO("Estágio"),
    EMPRESA_JUNIOR("Empresa Júnior"),
    VOLUNTARIADO("Voluntariado"),
    PUBLICACAO_CIENTIFICA("Publicação Científica"),
    OUTRA("Outra");

    private final String rotulo;

    Experiencia(String rotulo) {
        this.rotulo = rotulo;
    }

    public String getRotulo() {
        return rotulo;
    }
}
