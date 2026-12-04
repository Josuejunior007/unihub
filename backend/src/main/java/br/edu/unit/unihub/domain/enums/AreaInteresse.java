package br.edu.unit.unihub.domain.enums;

public enum AreaInteresse {
    TECNOLOGIA("Tecnologia"),
    SAUDE("Saúde"),
    ENGENHARIA("Engenharia"),
    GESTAO("Gestão"),
    EDUCACAO("Educação"),
    ARTES_DESIGN("Artes e Design"),
    JURIDICA("Jurídica"),
    CIENCIAS_SOCIAIS("Ciências Sociais"),
    CIENCIAS_BIOLOGICAS("Ciências Biológicas"),
    OUTRA("Outra");

    private final String rotulo;

    AreaInteresse(String rotulo) {
        this.rotulo = rotulo;
    }

    public String getRotulo() {
        return rotulo;
    }
}
