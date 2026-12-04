package br.edu.unit.unihub.security;

import br.edu.unit.unihub.config.AppProperties;
import br.edu.unit.unihub.domain.Usuario;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Service;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.Optional;
import java.util.UUID;

@Service
public class JwtService {

    private final SecretKey chave;
    private final long expiracaoSegundos;

    public JwtService(AppProperties propriedades) {
        this.chave = Keys.hmacShaKeyFor(
                propriedades.jwt().secret().getBytes(StandardCharsets.UTF_8));
        this.expiracaoSegundos = propriedades.jwt().expiracaoHoras() * 3600L;
    }

    public String gerarToken(Usuario usuario) {
        Instant agora = Instant.now();
        return Jwts.builder()
                .subject(usuario.getId().toString())
                .claim("role", usuario.getRole().name())
                .issuedAt(Date.from(agora))
                .expiration(Date.from(agora.plusSeconds(expiracaoSegundos)))
                .signWith(chave)
                .compact();
    }

    public Instant expiracaoDe(Instant emissao) {
        return emissao.plusSeconds(expiracaoSegundos);
    }

    public Instant expiracaoPadrao() {
        return Instant.now().plusSeconds(expiracaoSegundos);
    }

    public Optional<UUID> lerUsuarioId(String token) {
        try {
            String subject = Jwts.parser()
                    .verifyWith(chave)
                    .build()
                    .parseSignedClaims(token)
                    .getPayload()
                    .getSubject();
            return Optional.of(UUID.fromString(subject));
        } catch (JwtException | IllegalArgumentException ex) {
            return Optional.empty();
        }
    }
}
