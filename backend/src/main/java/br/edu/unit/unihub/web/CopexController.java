package br.edu.unit.unihub.web;

import br.edu.unit.unihub.security.UsuarioAutenticado;
import br.edu.unit.unihub.service.CopexService;
import br.edu.unit.unihub.service.MetricaService;
import br.edu.unit.unihub.service.OportunidadeService;
import br.edu.unit.unihub.web.dto.CopexDtos;
import br.edu.unit.unihub.web.dto.OportunidadeDtos;
import br.edu.unit.unihub.web.dto.UsuarioDto;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/copex")
@PreAuthorize("hasRole('COPEX')")
public class CopexController {

    private final CopexService copexService;
    private final OportunidadeService oportunidadeService;
    private final MetricaService metricaService;

    public CopexController(CopexService copexService,
                           OportunidadeService oportunidadeService,
                           MetricaService metricaService) {
        this.copexService = copexService;
        this.oportunidadeService = oportunidadeService;
        this.metricaService = metricaService;
    }

    @GetMapping("/pendencias")
    public CopexDtos.PendenciasDto pendencias() {
        return copexService.pendencias();
    }

    @PostMapping("/oportunidades/{id}/aprovar")
    public OportunidadeDtos.OportunidadeDetalheDto aprovar(
            @PathVariable UUID id,
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        return oportunidadeService.aprovar(id, principal.id());
    }

    @PostMapping("/oportunidades/{id}/devolver")
    public OportunidadeDtos.OportunidadeDetalheDto devolver(
            @PathVariable UUID id,
            @AuthenticationPrincipal UsuarioAutenticado principal,
            @Valid @RequestBody CopexDtos.DevolverRequest requisicao) {
        return oportunidadeService.devolver(id, principal.id(), requisicao.justificativa());
    }

    @PostMapping("/contas/{id}/aprovar")
    public UsuarioDto aprovarConta(@PathVariable UUID id) {
        return copexService.aprovarConta(id);
    }

    @PostMapping("/contas/{id}/rejeitar")
    public UsuarioDto rejeitarConta(
            @PathVariable UUID id,
            @Valid @RequestBody CopexDtos.RejeitarContaRequest requisicao) {
        return copexService.rejeitarConta(id, requisicao.justificativa());
    }

    @GetMapping("/metricas")
    public CopexDtos.MetricasDto metricas() {
        return metricaService.metricas();
    }
}
