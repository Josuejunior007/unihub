package br.edu.unit.unihub.web;

import br.edu.unit.unihub.security.UsuarioAutenticado;
import br.edu.unit.unihub.service.InscricaoService;
import br.edu.unit.unihub.web.dto.InscricaoDtos;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/inscricoes")
public class InscricaoController {

    private final InscricaoService inscricaoService;

    public InscricaoController(InscricaoService inscricaoService) {
        this.inscricaoService = inscricaoService;
    }

    @GetMapping("/minhas")
    @PreAuthorize("hasRole('ALUNO')")
    public List<InscricaoDtos.InscricaoResumoDto> minhas(
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        return inscricaoService.minhas(principal.id());
    }

    @PostMapping("/{id}/cancelar")
    @PreAuthorize("hasRole('ALUNO')")
    public InscricaoDtos.InscricaoResumoDto cancelar(
            @PathVariable UUID id,
            @AuthenticationPrincipal UsuarioAutenticado principal,
            @Valid @RequestBody InscricaoDtos.CancelarInscricaoRequest requisicao) {
        return inscricaoService.cancelar(id, principal.id(), requisicao.justificativa());
    }

    @PostMapping("/{id}/avaliar")
    @PreAuthorize("hasAnyRole('PROFESSOR','CARREIRAS')")
    public InscricaoDtos.InscricaoResumoDto avaliar(
            @PathVariable UUID id,
            @AuthenticationPrincipal UsuarioAutenticado principal,
            @Valid @RequestBody InscricaoDtos.AvaliarInscricaoRequest requisicao) {
        return inscricaoService.avaliar(id, principal.id(), requisicao);
    }
}
