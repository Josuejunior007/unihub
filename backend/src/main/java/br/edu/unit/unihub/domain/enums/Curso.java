package br.edu.unit.unihub.domain.enums;

public enum Curso {
    ENGENHARIA_COMPUTACAO("Engenharia da Computação"),
    CIENCIA_COMPUTACAO("Ciência da Computação"),
    SISTEMAS_INFORMACAO("Sistemas de Informação"),
    ENGENHARIA_CIVIL("Engenharia Civil"),
    ENGENHARIA_PRODUCAO("Engenharia de Produção"),
    ADMINISTRACAO("Administração"),
    CIENCIAS_CONTABEIS("Ciências Contábeis"),
    DIREITO("Direito"),
    MEDICINA("Medicina"),
    ENFERMAGEM("Enfermagem"),
    FISIOTERAPIA("Fisioterapia"),
    PSICOLOGIA("Psicologia"),
    ARQUITETURA_URBANISMO("Arquitetura e Urbanismo"),
    DESIGN("Design"),
    PUBLICIDADE_PROPAGANDA("Publicidade e Propaganda"),
    PEDAGOGIA("Pedagogia"),
    EDUCACAO_FISICA("Educação Física"),
    BIOMEDICINA("Biomedicina"),
    FARMACIA("Farmácia"),
    OUTRO("Outro curso");

    private final String rotulo;

    Curso(String rotulo) {
        this.rotulo = rotulo;
    }

    public String getRotulo() {
        return rotulo;
    }
}
