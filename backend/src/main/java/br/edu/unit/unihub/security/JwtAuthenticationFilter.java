package br.edu.unit.unihub.security;

import br.edu.unit.unihub.domain.Usuario;
import br.edu.unit.unihub.domain.enums.StatusUsuario;
import br.edu.unit.unihub.repository.UsuarioRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String PREFIXO = "Bearer ";

    private final JwtService jwtService;
    private final UsuarioRepository usuarioRepository;

    public JwtAuthenticationFilter(JwtService jwtService, UsuarioRepository usuarioRepository) {
        this.jwtService = jwtService;
        this.usuarioRepository = usuarioRepository;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith(PREFIXO)
                && SecurityContextHolder.getContext().getAuthentication() == null) {
            String token = header.substring(PREFIXO.length()).trim();
            jwtService.lerUsuarioId(token).ifPresent(id -> usuarioRepository.findById(id)
                    .filter(usuario -> usuario.getStatus() == StatusUsuario.ATIVO)
                    .ifPresent(usuario -> autenticar(request, usuario)));
        }
        filterChain.doFilter(request, response);
    }

    private void autenticar(HttpServletRequest request, Usuario usuario) {
        UsuarioAutenticado principal = new UsuarioAutenticado(usuario);
        UsernamePasswordAuthenticationToken autenticacao =
                new UsernamePasswordAuthenticationToken(principal, null, principal.getAuthorities());
        autenticacao.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
        SecurityContextHolder.getContext().setAuthentication(autenticacao);
    }
}
