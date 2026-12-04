package br.edu.unit.unihub.web;

import br.edu.unit.unihub.security.UsuarioAutenticado;
import br.edu.unit.unihub.service.NotificacaoService;
import br.edu.unit.unihub.web.dto.NotificacaoDtos;
import br.edu.unit.unihub.web.dto.OportunidadeDtos;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/notificacoes")
public class NotificacaoController {

    private final NotificacaoService notificacaoService;

    public NotificacaoController(NotificacaoService notificacaoService) {
        this.notificacaoService = notificacaoService;
    }

    @GetMapping
    public OportunidadeDtos.PaginaDto<NotificacaoDtos.NotificacaoDto> listar(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        Page<NotificacaoDtos.NotificacaoDto> pagina = notificacaoService.pagina(principal.id(), page, size);
        return new OportunidadeDtos.PaginaDto<>(pagina.getContent(), pagina.getNumber(),
                pagina.getSize(), pagina.getTotalElements(), pagina.getTotalPages());
    }

    @GetMapping("/nao-lidas/contagem")
    public NotificacaoDtos.ContagemDto contarNaoLidas(
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        return new NotificacaoDtos.ContagemDto(notificacaoService.contarNaoLidas(principal.id()));
    }

    @PostMapping("/{id}/ler")
    public ResponseEntity<Void> marcarLida(@PathVariable UUID id,
                                           @AuthenticationPrincipal UsuarioAutenticado principal) {
        notificacaoService.marcarLida(principal.id(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/preferencias")
    public NotificacaoDtos.PreferenciasDto preferencias(
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        return notificacaoService.obterPreferencias(principal.id());
    }

    @PutMapping("/preferencias")
    public NotificacaoDtos.PreferenciasDto salvarPreferencias(
            @AuthenticationPrincipal UsuarioAutenticado principal,
            @Valid @RequestBody NotificacaoDtos.PreferenciasRequest requisicao) {
        return notificacaoService.salvarPreferencias(principal.id(), requisicao);
    }

    @GetMapping("/telegram/status")
    public NotificacaoDtos.TelegramStatusDto statusTelegram(
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        return notificacaoService.statusTelegram(principal.id());
    }

    @PostMapping("/telegram/vincular")
    public NotificacaoDtos.TelegramStatusDto vincularTelegram(
            @AuthenticationPrincipal UsuarioAutenticado principal,
            @Valid @RequestBody NotificacaoDtos.VincularTelegramRequest requisicao) {
        return notificacaoService.vincularTelegram(principal.id(), requisicao.chatId());
    }

    @DeleteMapping("/telegram/vinculo")
    public ResponseEntity<Void> desvincularTelegram(
            @AuthenticationPrincipal UsuarioAutenticado principal) {
        notificacaoService.desvincularTelegram(principal.id());
        return ResponseEntity.noContent().build();
    }
}
