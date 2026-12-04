package br.edu.unit.unihub.service;

import br.edu.unit.unihub.domain.Usuario;
import br.edu.unit.unihub.domain.enums.StatusUsuario;
import br.edu.unit.unihub.integration.EmailSender;
import br.edu.unit.unihub.repository.UsuarioRepository;
import br.edu.unit.unihub.web.dto.CopexDtos;
import br.edu.unit.unihub.web.dto.Mappers;
import br.edu.unit.unihub.web.dto.UsuarioDto;
import br.edu.unit.unihub.web.erro.ApiException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class CopexService {

    private final OportunidadeService oportunidadeService;
    private final UsuarioRepository usuarios;
    private final EmailSender emailSender;

    public CopexService(OportunidadeService oportunidadeService,
                        UsuarioRepository usuarios,
                        EmailSender emailSender) {
        this.oportunidadeService = oportunidadeService;
        this.usuarios = usuarios;
        this.emailSender = emailSender;
    }

    @Transactional(readOnly = true)
    public CopexDtos.PendenciasDto pendencias() {
        List<UsuarioDto> contas = usuarios.findByStatus(StatusUsuario.PENDENTE_APROVACAO).stream()
                .map(Mappers::usuario)
                .toList();
        return new CopexDtos.PendenciasDto(oportunidadeService.pendenciasCopex(), contas);
    }

    @Transactional
    public UsuarioDto aprovarConta(UUID usuarioId) {
        Usuario usuario = carregarPendente(usuarioId);
        usuario.setStatus(StatusUsuario.ATIVO);
        emailSender.enviar(usuario.getEmail(), "Conta aprovada no UniHub",
                "Olá, " + usuario.getNomeCompleto() + "!\n\nSua conta institucional foi aprovada "
                + "pelo COPEX. Você já pode acessar o UniHub com seu CPF e senha.");
        return Mappers.usuario(usuario);
    }

    @Transactional
    public UsuarioDto rejeitarConta(UUID usuarioId, String justificativa) {
        Usuario usuario = carregarPendente(usuarioId);
        usuario.setStatus(StatusUsuario.REJEITADO);
        emailSender.enviar(usuario.getEmail(), "Cadastro não aprovado no UniHub",
                "Olá, " + usuario.getNomeCompleto() + "!\n\nSeu cadastro institucional não foi "
                + "aprovado pelo COPEX.\n\nJustificativa: " + justificativa.trim());
        return Mappers.usuario(usuario);
    }

    private Usuario carregarPendente(UUID usuarioId) {
        Usuario usuario = usuarios.findById(usuarioId)
                .orElseThrow(() -> ApiException.naoEncontrado("Usuário não encontrado."));
        if (usuario.getStatus() != StatusUsuario.PENDENTE_APROVACAO) {
            throw new ApiException(HttpStatus.CONFLICT, "ESTADO_INVALIDO",
                    "Esta conta não está pendente de aprovação.");
        }
        return usuario;
    }
}
