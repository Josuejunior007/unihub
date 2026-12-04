package br.edu.unit.unihub.service;

import br.edu.unit.unihub.domain.TokenAcesso;
import br.edu.unit.unihub.domain.Usuario;
import br.edu.unit.unihub.domain.enums.TipoToken;
import br.edu.unit.unihub.repository.TokenAcessoRepository;
import br.edu.unit.unihub.web.erro.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.HexFormat;

/**
 * Tokens de uso único para confirmação de e-mail e recuperação de senha.
 * Apenas o hash SHA-256 é persistido; o valor bruto só existe no e-mail.
 */
@Service
public class TokenService {

    private final TokenAcessoRepository tokenRepository;
    private final SecureRandom random = new SecureRandom();

    public TokenService(TokenAcessoRepository tokenRepository) {
        this.tokenRepository = tokenRepository;
    }

    @Transactional
    public String criar(Usuario usuario, TipoToken tipo, Duration validade) {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        String bruto = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

        TokenAcesso token = new TokenAcesso();
        token.setUsuario(usuario);
        token.setTipo(tipo);
        token.setHash(hash(bruto));
        token.setExpiraEm(Instant.now().plus(validade));
        tokenRepository.save(token);
        return bruto;
    }

    @Transactional
    public Usuario consumir(String bruto, TipoToken tipo) {
        TokenAcesso token = tokenRepository.findByHashAndTipo(hash(bruto), tipo)
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "TOKEN_INVALIDO",
                        "Link inválido ou expirado. Solicite um novo."));
        if (!token.valido()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "TOKEN_INVALIDO",
                    "Link inválido ou expirado. Solicite um novo.");
        }
        token.setUsadoEm(Instant.now());
        return token.getUsuario();
    }

    private static String hash(String valor) {
        try {
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(digest.digest(valor.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException("SHA-256 indisponível", e);
        }
    }
}
