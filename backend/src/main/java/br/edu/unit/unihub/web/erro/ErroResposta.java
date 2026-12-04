package br.edu.unit.unihub.web.erro;

import java.util.List;

/** Formato único de erro da API. */
public record ErroResposta(int status, String codigo, String mensagem, List<Campo> detalhes) {

    public record Campo(String campo, String mensagem) {
    }

    public static ErroResposta de(int status, String codigo, String mensagem) {
        return new ErroResposta(status, codigo, mensagem, List.of());
    }
}
