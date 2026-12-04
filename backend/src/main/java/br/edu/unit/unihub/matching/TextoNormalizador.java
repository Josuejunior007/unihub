package br.edu.unit.unihub.matching;

import java.text.Normalizer;
import java.util.Locale;

/** Normalização de texto usada na comparação de habilidades (RN04). */
public final class TextoNormalizador {

    private TextoNormalizador() {
    }

    public static String normalizar(String valor) {
        if (valor == null) {
            return "";
        }
        String semAcento = Normalizer.normalize(valor, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "");
        return semAcento.trim().toUpperCase(Locale.ROOT).replaceAll("\\s+", " ");
    }
}
