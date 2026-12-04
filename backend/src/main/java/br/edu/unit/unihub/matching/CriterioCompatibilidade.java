package br.edu.unit.unihub.matching;

/**
 * Critérios do motor de compatibilidade, com os pesos definidos na Seção 3 do
 * levantamento de requisitos.
 */
public enum CriterioCompatibilidade {
    CURSO(30, "Curso"),
    HABILIDADES(25, "Habilidades"),
    AREAS(20, "Áreas de interesse"),
    PERIODO(10, "Período"),
    HORARIOS(10, "Horários"),
    EXPERIENCIAS(5, "Experiências");

    private final int peso;
    private final String rotulo;

    CriterioCompatibilidade(int peso, String rotulo) {
        this.peso = peso;
        this.rotulo = rotulo;
    }

    public int getPeso() {
        return peso;
    }

    public String getRotulo() {
        return rotulo;
    }
}
