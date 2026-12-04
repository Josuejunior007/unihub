package br.edu.unit.unihub.web;

import br.edu.unit.unihub.security.UsuarioAutenticado;
import br.edu.unit.unihub.service.CopilotService;
import br.edu.unit.unihub.web.dto.CopilotDtos;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/v1")
public class CopilotController {

    private final CopilotService copilotService;

    public CopilotController(CopilotService copilotService) {
        this.copilotService = copilotService;
    }

    @PostMapping("/copilot/mensagens")
    public CopilotDtos.CopilotRespostaDto responder(
            @AuthenticationPrincipal UsuarioAutenticado principal,
            @Valid @RequestBody CopilotDtos.CopilotRequest requisicao) {
        return copilotService.responder(principal.usuario().getRole(), requisicao);
    }

    @PostMapping("/oportunidades/assistente-descricao")
    @PreAuthorize("hasAnyRole('PROFESSOR','CARREIRAS','COPEX')")
    public CopilotDtos.AssistenteDescricaoResponse sugerirDescricao(
            @Valid @RequestBody CopilotDtos.AssistenteDescricaoRequest requisicao) {
        return copilotService.sugerirDescricao(requisicao.topicos());
    }
}
