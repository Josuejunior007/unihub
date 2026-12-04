package br.edu.unit.unihub.service;

import br.edu.unit.unihub.config.AppProperties;
import br.edu.unit.unihub.domain.Inscricao;
import br.edu.unit.unihub.domain.Notificacao;
import br.edu.unit.unihub.domain.Oportunidade;
import br.edu.unit.unihub.domain.PerfilAluno;
import br.edu.unit.unihub.domain.PreferenciaNotificacao;
import br.edu.unit.unihub.domain.Usuario;
import br.edu.unit.unihub.domain.enums.CanalNotificacao;
import br.edu.unit.unihub.domain.enums.Role;
import br.edu.unit.unihub.domain.enums.StatusUsuario;
import br.edu.unit.unihub.integration.EmailSender;
import br.edu.unit.unihub.integration.PushSender;
import br.edu.unit.unihub.integration.TelegramSender;
import br.edu.unit.unihub.matching.CompatibilidadeService;
import br.edu.unit.unihub.matching.PerfilCompatibilidade;
import br.edu.unit.unihub.matching.RequisitosVaga;
import br.edu.unit.unihub.matching.ResultadoCompatibilidade;
import br.edu.unit.unihub.repository.InscricaoRepository;
import br.edu.unit.unihub.repository.NotificacaoRepository;
import br.edu.unit.unihub.repository.PerfilAlunoRepository;
import br.edu.unit.unihub.repository.PreferenciaNotificacaoRepository;
import br.edu.unit.unihub.repository.UsuarioRepository;
import br.edu.unit.unihub.web.dto.Mappers;
import br.edu.unit.unihub.web.dto.NotificacaoDtos;
import br.edu.unit.unihub.web.erro.ApiException;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.Instant;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
public class NotificacaoService {

    private static final DateTimeFormatter DATA = DateTimeFormatter.ofPattern("dd/MM/yyyy");
    private static final Locale BR = Locale.forLanguageTag("pt-BR");

    private final NotificacaoRepository notificacoes;
    private final PreferenciaNotificacaoRepository preferenciasRepo;
    private final PerfilAlunoRepository perfis;
    private final InscricaoRepository inscricoes;
    private final UsuarioRepository usuarios;
    private final CompatibilidadeService compatibilidade;
    private final EmailSender emailSender;
    private final PushSender pushSender;
    private final TelegramSender telegramSender;
    private final AppProperties propriedades;

    public NotificacaoService(NotificacaoRepository notificacoes,
                              PreferenciaNotificacaoRepository preferenciasRepo,
                              PerfilAlunoRepository perfis,
                              InscricaoRepository inscricoes,
                              UsuarioRepository usuarios,
                              CompatibilidadeService compatibilidade,
                              EmailSender emailSender,
                              PushSender pushSender,
                              TelegramSender telegramSender,
                              AppProperties propriedades) {
        this.notificacoes = notificacoes;
        this.preferenciasRepo = preferenciasRepo;
        this.perfis = perfis;
        this.inscricoes = inscricoes;
        this.usuarios = usuarios;
        this.compatibilidade = compatibilidade;
        this.emailSender = emailSender;
        this.pushSender = pushSender;
        this.telegramSender = telegramSender;
        this.propriedades = propriedades;
    }

    /** RF11/RN15: alerta proativo para alunos com compatibilidade mínima na publicação. */
    @Transactional
    public void notificarPublicacao(Oportunidade vaga) {
        RequisitosVaga requisitos = RequisitosVaga.de(vaga);
        int limite = propriedades.notificacoes().limiteCompatibilidade();

        for (PerfilAluno perfil : perfis.listarPorPapelEStatus(Role.ALUNO, StatusUsuario.ATIVO)) {
            ResultadoCompatibilidade resultado =
                    compatibilidade.calcular(PerfilCompatibilidade.de(perfil), requisitos);
            if (resultado.percentual() < limite) {
                continue;
            }
            Usuario aluno = perfil.getUsuario();
            PreferenciaNotificacao preferencia = preferenciasRepo.findByUsuarioId(aluno.getId()).orElse(null);
            if (!tipoDeInteresse(preferencia, vaga)) {
                continue;
            }
            String titulo = "Nova oportunidade com " + formato(resultado.percentual()) + "% de compatibilidade";
            String mensagem = vaga.getTitulo() + " · " + vaga.getTipo().getRotulo()
                    + ". Inscrições até " + vaga.getPrazoInscricao().format(DATA) + ".";
            String link = "/oportunidades/" + vaga.getId();
            registrar(aluno, titulo, mensagem, link);
            despacharCanais(aluno, preferencia, titulo, mensagem);
        }
    }

    /** RF14: lembrete de prazo para alunos compatíveis que ainda não se inscreveram. */
    @Transactional
    public void notificarEncerramentoProximo(Oportunidade vaga) {
        RequisitosVaga requisitos = RequisitosVaga.de(vaga);
        int limite = propriedades.notificacoes().limiteCompatibilidade();
        String link = "/oportunidades/" + vaga.getId();

        for (PerfilAluno perfil : perfis.listarPorPapelEStatus(Role.ALUNO, StatusUsuario.ATIVO)) {
            Usuario aluno = perfil.getUsuario();
            if (inscricoes.existsByAlunoIdAndOportunidadeIdAndStatusNot(aluno.getId(), vaga.getId(),
                    br.edu.unit.unihub.domain.enums.StatusInscricao.CANCELADA)) {
                continue;
            }
            ResultadoCompatibilidade resultado =
                    compatibilidade.calcular(PerfilCompatibilidade.de(perfil), requisitos);
            if (resultado.percentual() < limite) {
                continue;
            }
            PreferenciaNotificacao preferencia = preferenciasRepo.findByUsuarioId(aluno.getId()).orElse(null);
            if (!tipoDeInteresse(preferencia, vaga)) {
                continue;
            }
            boolean jaAvisado = notificacoes.existsByUsuarioIdAndLinkAndCriadaEmAfter(
                    aluno.getId(), link, Instant.now().minus(Duration.ofHours(20)));
            if (jaAvisado) {
                continue;
            }
            String titulo = "Prazo encerrando: " + vaga.getTitulo();
            String mensagem = "As inscrições para " + vaga.getTitulo() + " terminam em "
                    + vaga.getPrazoInscricao().format(DATA)
                    + ". Sua compatibilidade é de " + formato(resultado.percentual()) + "%.";
            registrar(aluno, titulo, mensagem, link);
            despacharCanais(aluno, preferencia, titulo, mensagem);
        }
    }

    /** RF20: notificação automática do resultado da seleção. */
    @Transactional
    public void notificarResultado(Inscricao inscricao) {
        Usuario aluno = inscricao.getAluno();
        String titulo = "Resultado da sua inscrição: " + inscricao.getStatus().name().replace('_', ' ');
        String mensagem = "Sua inscrição em " + inscricao.getOportunidade().getTitulo()
                + " foi atualizada para " + inscricao.getStatus().name().replace('_', ' ') + ".";
        if (inscricao.getParecerAvaliacao() != null && !inscricao.getParecerAvaliacao().isBlank()) {
            mensagem += " Parecer: " + inscricao.getParecerAvaliacao();
        }
        registrar(aluno, titulo, mensagem, "/inscricoes");
        PreferenciaNotificacao preferencia = preferenciasRepo.findByUsuarioId(aluno.getId()).orElse(null);
        despacharCanais(aluno, preferencia, titulo, mensagem);
    }

    @Transactional(readOnly = true)
    public Page<NotificacaoDtos.NotificacaoDto> pagina(UUID usuarioId, int page, int size) {
        int tamanho = Math.min(Math.max(size, 1), 100);
        return notificacoes.findByUsuarioIdOrderByCriadaEmDesc(usuarioId,
                        PageRequest.of(Math.max(page, 0), tamanho))
                .map(Mappers::notificacao);
    }

    @Transactional
    public void marcarLida(UUID usuarioId, UUID notificacaoId) {
        Notificacao notificacao = notificacoes.findByIdAndUsuarioId(notificacaoId, usuarioId)
                .orElseThrow(() -> ApiException.naoEncontrado("Notificação não encontrada."));
        notificacao.setLida(true);
    }

    @Transactional(readOnly = true)
    public long contarNaoLidas(UUID usuarioId) {
        return notificacoes.countByUsuarioIdAndLidaFalse(usuarioId);
    }

    @Transactional(readOnly = true)
    public NotificacaoDtos.PreferenciasDto obterPreferencias(UUID usuarioId) {
        return preferenciasRepo.findByUsuarioId(usuarioId)
                .map(this::paraDto)
                .orElseGet(() -> new NotificacaoDtos.PreferenciasDto(
                        true, true, false, new LinkedHashSet<>(), false));
    }

    @Transactional
    public NotificacaoDtos.PreferenciasDto salvarPreferencias(UUID usuarioId,
                                                              NotificacaoDtos.PreferenciasRequest requisicao) {
        PreferenciaNotificacao preferencia = obterOuCriar(usuarioId);
        preferencia.setPush(requisicao.push());
        preferencia.setEmail(requisicao.email());
        preferencia.setTelegram(requisicao.telegram());
        preferencia.setTiposInteresse(requisicao.tiposInteresse() == null
                ? new LinkedHashSet<>()
                : new LinkedHashSet<>(requisicao.tiposInteresse()));
        preferenciasRepo.save(preferencia);
        return paraDto(preferencia);
    }

    @Transactional
    public NotificacaoDtos.TelegramStatusDto vincularTelegram(UUID usuarioId, String chatId) {
        PreferenciaNotificacao preferencia = obterOuCriar(usuarioId);
        preferencia.setTelegramChatId(chatId.trim());
        preferencia.setTelegram(true);
        preferenciasRepo.save(preferencia);
        return statusTelegram(preferencia);
    }

    @Transactional
    public void desvincularTelegram(UUID usuarioId) {
        PreferenciaNotificacao preferencia = obterOuCriar(usuarioId);
        preferencia.setTelegramChatId(null);
        preferencia.setTelegram(false);
        preferenciasRepo.save(preferencia);
    }

    @Transactional(readOnly = true)
    public NotificacaoDtos.TelegramStatusDto statusTelegram(UUID usuarioId) {
        return preferenciasRepo.findByUsuarioId(usuarioId)
                .map(this::statusTelegram)
                .orElse(new NotificacaoDtos.TelegramStatusDto(false, null));
    }

    private NotificacaoDtos.TelegramStatusDto statusTelegram(PreferenciaNotificacao preferencia) {
        String chatId = preferencia.getTelegramChatId();
        boolean vinculado = chatId != null && !chatId.isBlank();
        String mascarado = vinculado
                ? "***" + chatId.substring(Math.max(0, chatId.length() - 4))
                : null;
        return new NotificacaoDtos.TelegramStatusDto(vinculado, mascarado);
    }

    private PreferenciaNotificacao obterOuCriar(UUID usuarioId) {
        return preferenciasRepo.findByUsuarioId(usuarioId).orElseGet(() -> {
            PreferenciaNotificacao preferencia = new PreferenciaNotificacao();
            preferencia.setUsuario(usuarios.getReferenceById(usuarioId));
            return preferencia;
        });
    }

    private NotificacaoDtos.PreferenciasDto paraDto(PreferenciaNotificacao preferencia) {
        boolean vinculado = preferencia.getTelegramChatId() != null
                && !preferencia.getTelegramChatId().isBlank();
        return new NotificacaoDtos.PreferenciasDto(
                preferencia.isPush(),
                preferencia.isEmail(),
                preferencia.isTelegram(),
                new LinkedHashSet<>(preferencia.getTiposInteresse()),
                vinculado);
    }

    private boolean tipoDeInteresse(PreferenciaNotificacao preferencia, Oportunidade vaga) {
        return preferencia == null
                || preferencia.getTiposInteresse().isEmpty()
                || preferencia.getTiposInteresse().contains(vaga.getTipo());
    }

    private void registrar(Usuario usuario, String titulo, String mensagem, String link) {
        Notificacao notificacao = new Notificacao();
        notificacao.setUsuario(usuario);
        notificacao.setTitulo(titulo);
        notificacao.setMensagem(mensagem);
        notificacao.setLink(link);
        notificacao.setCanal(CanalNotificacao.CENTRAL);
        notificacao.setLida(false);
        notificacoes.save(notificacao);
    }

    private void despacharCanais(Usuario usuario, PreferenciaNotificacao preferencia,
                                 String titulo, String mensagem) {
        if (preferencia == null || preferencia.isEmail()) {
            emailSender.enviar(usuario.getEmail(), titulo, mensagem);
        }
        if (preferencia == null || preferencia.isPush()) {
            pushSender.enviar(usuario.getEmail(), titulo, mensagem);
        }
        if (preferencia != null && preferencia.isTelegram()
                && preferencia.getTelegramChatId() != null
                && !preferencia.getTelegramChatId().isBlank()) {
            telegramSender.enviar(preferencia.getTelegramChatId(), titulo + "\n" + mensagem);
        }
    }

    private static String formato(double percentual) {
        return String.format(BR, "%.1f", percentual);
    }
}
