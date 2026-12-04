package br.edu.unit.unihub.service;

import br.edu.unit.unihub.config.AppProperties;
import br.edu.unit.unihub.domain.AcessoRegistro;
import br.edu.unit.unihub.domain.CpfValidator;
import br.edu.unit.unihub.domain.PerfilAluno;
import br.edu.unit.unihub.domain.Usuario;
import br.edu.unit.unihub.domain.enums.Role;
import br.edu.unit.unihub.domain.enums.StatusUsuario;
import br.edu.unit.unihub.domain.enums.TipoToken;
import br.edu.unit.unihub.integration.EmailSender;
import br.edu.unit.unihub.repository.AcessoRegistroRepository;
import br.edu.unit.unihub.repository.PerfilAlunoRepository;
import br.edu.unit.unihub.repository.UsuarioRepository;
import br.edu.unit.unihub.security.JwtService;
import br.edu.unit.unihub.web.dto.AuthDtos;
import br.edu.unit.unihub.web.dto.Mappers;
import br.edu.unit.unihub.web.dto.UsuarioDto;
import br.edu.unit.unihub.web.erro.ApiException;
import br.edu.unit.unihub.web.erro.ErroResposta;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.util.List;
import java.util.Locale;
import java.util.Optional;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PerfilAlunoRepository perfis;
    private final AcessoRegistroRepository acessos;
    private final PasswordEncoder encoder;
    private final JwtService jwtService;
    private final TokenService tokenService;
    private final EmailSender emailSender;
    private final AppProperties propriedades;

    public AuthService(UsuarioRepository usuarios,
                       PerfilAlunoRepository perfis,
                       AcessoRegistroRepository acessos,
                       PasswordEncoder encoder,
                       JwtService jwtService,
                       TokenService tokenService,
                       EmailSender emailSender,
                       AppProperties propriedades) {
        this.usuarios = usuarios;
        this.perfis = perfis;
        this.acessos = acessos;
        this.encoder = encoder;
        this.jwtService = jwtService;
        this.tokenService = tokenService;
        this.emailSender = emailSender;
        this.propriedades = propriedades;
    }

    @Transactional
    public AuthDtos.RegistroResponse registrar(AuthDtos.RegistroRequest requisicao) {
        String cpf = CpfValidator.normalizar(requisicao.cpf());
        if (!CpfValidator.valido(cpf)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDACAO", "CPF inválido.",
                    List.of(new ErroResposta.Campo("cpf", "CPF inválido")));
        }
        if (usuarios.existsByCpf(cpf)) {
            throw ApiException.conflito("CONFLITO", "Já existe uma conta cadastrada com este CPF.");
        }
        String email = requisicao.email().trim().toLowerCase(Locale.ROOT);
        if (usuarios.existsByEmail(email)) {
            throw ApiException.conflito("CONFLITO", "Já existe uma conta cadastrada com este e-mail.");
        }

        Role papel = requisicao.role() == null ? Role.ALUNO : requisicao.role();
        if (papel == Role.COPEX) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDACAO",
                    "O perfil COPEX é criado pela coordenação institucional.",
                    List.of(new ErroResposta.Campo("role", "Autocadastro não permitido para COPEX")));
        }
        if (papel != Role.ALUNO && !emailInstitucional(email)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDACAO",
                    "Perfis de professor/coordenador e do Setor de Carreiras exigem e-mail institucional.",
                    List.of(new ErroResposta.Campo("email", "Domínio institucional obrigatório")));
        }

        Usuario usuario = new Usuario();
        usuario.setCpf(cpf);
        usuario.setNomeCompleto(requisicao.nomeCompleto().trim());
        usuario.setEmail(email);
        usuario.setSenhaHash(encoder.encode(requisicao.senha()));
        usuario.setRole(papel);
        usuario.setStatus(StatusUsuario.PENDENTE_EMAIL);
        usuario.setEmailConfirmado(false);
        usuarios.save(usuario);

        String token = tokenService.criar(usuario, TipoToken.CONFIRMACAO_EMAIL, Duration.ofHours(24));
        emailSender.enviar(email, "Confirme seu cadastro no UniHub", corpoConfirmacao(usuario, token));

        return new AuthDtos.RegistroResponse(Mappers.usuario(usuario),
                "Cadastro criado. Confirme seu e-mail para ativar a conta.");
    }

    @Transactional
    public AuthDtos.LoginResponse login(AuthDtos.LoginRequest requisicao) {
        String cpf = CpfValidator.normalizar(requisicao.cpf());
        Usuario usuario = usuarios.findByCpf(cpf)
                .orElseThrow(() -> credenciaisInvalidas());
        if (!encoder.matches(requisicao.senha(), usuario.getSenhaHash())) {
            throw credenciaisInvalidas();
        }
        bloquearSeInativo(usuario);

        AcessoRegistro acesso = new AcessoRegistro();
        acesso.setUsuario(usuario);
        acessos.save(acesso);

        return new AuthDtos.LoginResponse(jwtService.gerarToken(usuario),
                jwtService.expiracaoPadrao(), Mappers.usuario(usuario));
    }

    @Transactional(readOnly = true)
    public AuthDtos.MeResponse me(java.util.UUID usuarioId) {
        Usuario usuario = buscar(usuarioId);
        PerfilAluno perfil = perfis.findByUsuarioId(usuarioId).orElse(null);
        return new AuthDtos.MeResponse(Mappers.usuario(usuario),
                perfil == null ? null : Mappers.perfil(perfil));
    }

    @Transactional
    public void confirmarEmail(String token) {
        Usuario usuario = tokenService.consumir(token, TipoToken.CONFIRMACAO_EMAIL);
        usuario.setEmailConfirmado(true);
        if (usuario.getStatus() == StatusUsuario.PENDENTE_EMAIL) {
            usuario.setStatus(usuario.getRole() == Role.ALUNO
                    ? StatusUsuario.ATIVO
                    : StatusUsuario.PENDENTE_APROVACAO);
        }
    }

    @Transactional
    public void recuperarSenha(String emailInformado) {
        Optional<Usuario> usuario = usuarios.findByEmail(emailInformado.trim().toLowerCase(Locale.ROOT));
        usuario.ifPresent(u -> {
            String token = tokenService.criar(u, TipoToken.RECUPERACAO_SENHA, Duration.ofMinutes(30));
            emailSender.enviar(u.getEmail(), "Redefinição de senha — UniHub", corpoRecuperacao(u, token));
        });
    }

    @Transactional
    public void redefinirSenha(String token, String novaSenha) {
        Usuario usuario = tokenService.consumir(token, TipoToken.RECUPERACAO_SENHA);
        usuario.setSenhaHash(encoder.encode(novaSenha));
    }

    @Transactional
    public void alterarSenha(java.util.UUID usuarioId, String senhaAtual, String novaSenha) {
        Usuario usuario = buscar(usuarioId);
        if (!encoder.matches(senhaAtual, usuario.getSenhaHash())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "VALIDACAO",
                    "Senha atual incorreta.",
                    List.of(new ErroResposta.Campo("senhaAtual", "Senha atual incorreta")));
        }
        usuario.setSenhaHash(encoder.encode(novaSenha));
    }

    @Transactional
    public UsuarioDto atualizarDados(java.util.UUID usuarioId,
                                     AuthDtos.AtualizarUsuarioRequest requisicao) {
        Usuario usuario = buscar(usuarioId);
        usuario.setNomeCompleto(requisicao.nomeCompleto().trim());
        perfis.findByUsuarioId(usuarioId).ifPresent(perfil -> {
            if (requisicao.emailContato() != null && !requisicao.emailContato().isBlank()) {
                perfil.setEmailContato(requisicao.emailContato().trim());
            }
        });
        return Mappers.usuario(usuario);
    }

    private Usuario buscar(java.util.UUID usuarioId) {
        return usuarios.findById(usuarioId)
                .orElseThrow(() -> ApiException.naoEncontrado("Usuário não encontrado."));
    }

    private void bloquearSeInativo(Usuario usuario) {
        switch (usuario.getStatus()) {
            case ATIVO -> {
            }
            case PENDENTE_EMAIL -> throw new ApiException(HttpStatus.FORBIDDEN, "EMAIL_NAO_CONFIRMADO",
                    "Confirme seu e-mail antes de entrar.");
            case PENDENTE_APROVACAO -> throw new ApiException(HttpStatus.FORBIDDEN, "AGUARDANDO_APROVACAO",
                    "Sua conta aguarda aprovação do COPEX.");
            default -> throw new ApiException(HttpStatus.FORBIDDEN, "CONTA_INATIVA",
                    "Conta inativa. Procure o COPEX para mais informações.");
        }
    }

    private boolean emailInstitucional(String email) {
        String dominio = email.substring(email.lastIndexOf('@') + 1).toLowerCase(Locale.ROOT);
        return propriedades.institucional().dominios().stream()
                .map(d -> d.trim().toLowerCase(Locale.ROOT))
                .anyMatch(dominio::equals);
    }

    private static ApiException credenciaisInvalidas() {
        return new ApiException(HttpStatus.UNAUTHORIZED, "NAO_AUTENTICADO",
                "CPF ou senha inválidos.");
    }

    private String corpoConfirmacao(Usuario usuario, String token) {
        return """
                Olá, %s!

                Recebemos seu cadastro no UniHub. Confirme seu e-mail acessando:
                %s/confirmar-email?token=%s

                O link expira em 24 horas. Se você não solicitou este cadastro, ignore esta mensagem.
                """.formatted(usuario.getNomeCompleto(), propriedades.frontendUrl(), token);
    }

    private String corpoRecuperacao(Usuario usuario, String token) {
        return """
                Olá, %s!

                Recebemos um pedido de redefinição de senha. Acesse:
                %s/redefinir-senha?token=%s

                O link expira em 30 minutos. Se você não solicitou, ignore esta mensagem.
                """.formatted(usuario.getNomeCompleto(), propriedades.frontendUrl(), token);
    }
}
