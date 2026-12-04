package br.edu.unit.unihub.web;

import br.edu.unit.unihub.domain.enums.Curso;
import br.edu.unit.unihub.domain.enums.TipoOportunidade;
import br.edu.unit.unihub.security.UsuarioAutenticado;
import br.edu.unit.unihub.service.InscricaoService;
import br.edu.unit.unihub.service.OportunidadeService;
import br.edu.unit.unihub.web.dto.InscricaoDtos;
import br.edu.unit.unihub.web.dto.OportunidadeDtos;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/oportunidades")
public class OportunidadeController {

    private final OportunidadeService oportunidadeService;
    private final InscricaoService inscricaoService;

    public OportunidadeController(OportunidadeService oportunidadeService,
                                  InscricaoService inscricaoService) {
        this.oportunidadeService = oportunidadeService;
        this.inscricaoService = inscricaoService;
    }

    @GetMapping
    public OportunidadeDtos.PaginaDto<OportunidadeDtos.OportunidadeResumoDto> buscar(
            @RequestParam(required = false) TipoOportunidade tipo,
            @RequestParam(required = false) Curso curso,
            @RequestParam(required = false) String q,
            @RequestParam(required = false)
            @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate prazoAte,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        return oportunidadeService.buscar(tipo, curso, q, prazoAte, page, size,
                principal.id(), principal.usuario().getRole());
    }

    @GetMapping("/recomendadas")
    @PreAuthorize("hasRole('ALUNO')")
    public List<OportunidadeDtos.OportunidadeResumoDto> recomendadas(
            @RequestParam(defaultValue = "20") int limite,
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        return oportunidadeService.recomendadas(principal.id(), limite);
    }

    @GetMapping("/minhas")
    @PreAuthorize("hasAnyRole('PROFESSOR','CARREIRAS')")
    public List<OportunidadeDtos.OportunidadeResumoDto> minhas(
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        return oportunidadeService.minhas(principal.id());
    }

    @GetMapping("/{id}")
    public OportunidadeDtos.OportunidadeDetalheDto detalhe(
            @PathVariable UUID id,
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        return oportunidadeService.detalhe(id, principal.id(), principal.usuario().getRole());
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('PROFESSOR','CARREIRAS')")
    public ResponseEntity<OportunidadeDtos.OportunidadeDetalheDto> criar(
            @AuthenticationPrincipal UsuarioAutenticado principal,
            @Valid @RequestBody OportunidadeDtos.OportunidadeRequest requisicao) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(oportunidadeService.criar(principal.id(), requisicao));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('PROFESSOR','CARREIRAS')")
    public OportunidadeDtos.OportunidadeDetalheDto atualizar(
            @PathVariable UUID id,
            @AuthenticationPrincipal UsuarioAutenticado principal,
            @Valid @RequestBody OportunidadeDtos.OportunidadeRequest requisicao) {
        return oportunidadeService.atualizar(id, principal.id(), requisicao);
    }

    @PostMapping("/{id}/submeter")
    @PreAuthorize("hasAnyRole('PROFESSOR','CARREIRAS')")
    public OportunidadeDtos.OportunidadeDetalheDto submeter(
            @PathVariable UUID id,
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        return oportunidadeService.submeter(id, principal.id());
    }

    @PostMapping("/{id}/encerrar")
    @PreAuthorize("hasAnyRole('PROFESSOR','CARREIRAS')")
    public OportunidadeDtos.OportunidadeDetalheDto encerrar(
            @PathVariable UUID id,
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        return oportunidadeService.encerrar(id, principal.id());
    }

    @GetMapping("/{id}/inscritos")
    @PreAuthorize("hasAnyRole('PROFESSOR','CARREIRAS')")
    public List<InscricaoDtos.CandidatoDto> inscritos(
            @PathVariable UUID id,
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        return oportunidadeService.inscritos(id, principal.id());
    }

    @PostMapping("/{id}/inscricoes")
    @PreAuthorize("hasRole('ALUNO')")
    public ResponseEntity<InscricaoDtos.InscricaoResumoDto> inscrever(
            @PathVariable UUID id,
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(inscricaoService.inscrever(id, principal.id()));
    }
}
