package br.edu.unit.unihub.domain.enums;

/**
 * Slot de disponibilidade: dia da semana x período. Usado para casar a
 * disponibilidade declarada pelo aluno com a carga exigida pela vaga.
 */
public enum SlotHorario {
    SEG_MANHA("Segunda", "Manhã"),
    SEG_TARDE("Segunda", "Tarde"),
    SEG_NOITE("Segunda", "Noite"),
    TER_MANHA("Terça", "Manhã"),
    TER_TARDE("Terça", "Tarde"),
    TER_NOITE("Terça", "Noite"),
    QUA_MANHA("Quarta", "Manhã"),
    QUA_TARDE("Quarta", "Tarde"),
    QUA_NOITE("Quarta", "Noite"),
    QUI_MANHA("Quinta", "Manhã"),
    QUI_TARDE("Quinta", "Tarde"),
    QUI_NOITE("Quinta", "Noite"),
    SEX_MANHA("Sexta", "Manhã"),
    SEX_TARDE("Sexta", "Tarde"),
    SEX_NOITE("Sexta", "Noite"),
    SAB_MANHA("Sábado", "Manhã"),
    SAB_TARDE("Sábado", "Tarde"),
    SAB_NOITE("Sábado", "Noite");

    private final String dia;
    private final String periodo;

    SlotHorario(String dia, String periodo) {
        this.dia = dia;
        this.periodo = periodo;
    }

    public String getRotulo() {
        return dia + " · " + periodo;
    }
}
