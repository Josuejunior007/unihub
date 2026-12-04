package br.edu.unit.unihub.web;

import br.edu.unit.unihub.security.UsuarioAutenticado;
import br.edu.unit.unihub.service.AuthService;
import br.edu.unit.unihub.web.dto.AuthDtos;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1/auth")
public class AuthController {

    private final AuthService authService;

    public AuthController(AuthService authService) {
        this.authService = authService;
    }

    @PostMapping("/registro")
    public ResponseEntity<AuthDtos.RegistroResponse> registrar(
            @Valid @RequestBody AuthDtos.RegistroRequest requisicao) {
        return ResponseEntity.status(HttpStatus.CREATED).body(authService.registrar(requisicao));
    }

    @PostMapping("/login")
    public AuthDtos.LoginResponse login(@Valid @RequestBody AuthDtos.LoginRequest requisicao) {
        return authService.login(requisicao);
    }

    @GetMapping("/me")
    public AuthDtos.MeResponse me(@AuthenticationPrincipal UsuarioAutenticado principal) {
        return authService.me(principal.id());
    }

    @PostMapping("/confirmar-email")
    public ResponseEntity<Void> confirmarEmail(@Valid @RequestBody AuthDtos.TokenRequest requisicao) {
        authService.confirmarEmail(requisicao.token());
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/recuperar-senha")
    public ResponseEntity<AuthDtos.MensagemResponse> recuperarSenha(
            @Valid @RequestBody AuthDtos.RecuperarSenhaRequest requisicao) {
        authService.recuperarSenha(requisicao.email());
        return ResponseEntity.status(HttpStatus.ACCEPTED).body(new AuthDtos.MensagemResponse(
                "Se o e-mail existir, enviaremos instruções de redefinição."));
    }

    @PostMapping("/redefinir-senha")
    public ResponseEntity<Void> redefinirSenha(
            @Valid @RequestBody AuthDtos.RedefinirSenhaRequest requisicao) {
        authService.redefinirSenha(requisicao.token(), requisicao.novaSenha());
        return ResponseEntity.noContent().build();
    }
}
