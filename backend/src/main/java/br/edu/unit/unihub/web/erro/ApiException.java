package br.edu.unit.unihub.web.erro;

import org.springframework.http.HttpStatus;

import java.util.List;

/** Exceção de negócio com código estável consumido pelo frontend. */
public class ApiException extends RuntimeException {

    private final HttpStatus status;
    private final String codigo;
    private final List<ErroResposta.Campo> detalhes;

    public ApiException(HttpStatus status, String codigo, String mensagem) {
        this(status, codigo, mensagem, List.of());
    }

    public ApiException(HttpStatus status, String codigo, String mensagem,
                        List<ErroResposta.Campo> detalhes) {
        super(mensagem);
        this.status = status;
        this.codigo = codigo;
        this.detalhes = detalhes == null ? List.of() : List.copyOf(detalhes);
    }

    public static ApiException naoEncontrado(String mensagem) {
        return new ApiException(HttpStatus.NOT_FOUND, "NAO_ENCONTRADO", mensagem);
    }

    public static ApiException conflito(String codigo, String mensagem) {
        return new ApiException(HttpStatus.CONFLICT, codigo, mensagem);
    }

    public static ApiException regra(String mensagem) {
        return new ApiException(HttpStatus.UNPROCESSABLE_ENTITY, "REGRA_NEGOCIO", mensagem);
    }

    public static ApiException proibido(String codigo, String mensagem) {
        return new ApiException(HttpStatus.FORBIDDEN, codigo, mensagem);
    }

    public HttpStatus status() {
        return status;
    }

    public String codigo() {
        return codigo;
    }

    public List<ErroResposta.Campo> detalhes() {
        return detalhes;
    }
}
