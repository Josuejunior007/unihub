package br.edu.unit.unihub.web;

import br.edu.unit.unihub.security.UsuarioAutenticado;
import br.edu.unit.unihub.service.AuthService;
import br.edu.unit.unihub.service.PerfilService;
import br.edu.unit.unihub.web.dto.AuthDtos;
import br.edu.unit.unihub.web.dto.PerfilDtos;
import br.edu.unit.unihub.web.dto.UsuarioDto;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class PerfilController {

    private final PerfilService perfilService;
    private final AuthService authService;

    public PerfilController(PerfilService perfilService, AuthService authService) {
        this.perfilService = perfilService;
        this.authService = authService;
    }

    @GetMapping("/perfil")
    @PreAuthorize("hasRole('ALUNO')")
    public PerfilDtos.PerfilDto obter(@AuthenticationPrincipal UsuarioAutenticado principal) {
        return perfilService.obter(principal.id());
    }

    @PutMapping("/perfil")
    @PreAuthorize("hasRole('ALUNO')")
    public PerfilDtos.PerfilDto salvar(@AuthenticationPrincipal UsuarioAutenticado principal,
                                       @Valid @RequestBody PerfilDtos.PerfilRequest requisicao) {
        return perfilService.salvar(principal.id(), requisicao);
    }

    @PutMapping("/usuarios/me")
    public UsuarioDto atualizarDados(@AuthenticationPrincipal UsuarioAutenticado principal,
                                     @Valid @RequestBody AuthDtos.AtualizarUsuarioRequest requisicao) {
        return authService.atualizarDados(principal.id(), requisicao);
    }

    @PutMapping("/usuarios/me/senha")
    public void alterarSenha(@AuthenticationPrincipal UsuarioAutenticado principal,
                             @Valid @RequestBody AuthDtos.AlterarSenhaRequest requisicao) {
        authService.alterarSenha(principal.id(), requisicao.senhaAtual(), requisicao.novaSenha());
    }
}
