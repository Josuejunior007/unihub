package br.edu.unit.unihub.domain.enums;

public enum FaixaCompatibilidade {
    ALTA,
    MEDIA,
    BAIXA;

    public static FaixaCompatibilidade dePercentual(double percentual) {
        if (percentual >= 80.0) {
            return ALTA;
        }
        if (percentual >= 60.0) {
            return MEDIA;
        }
        return BAIXA;
    }
}
