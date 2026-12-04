package br.edu.unit.unihub.service;

import br.edu.unit.unihub.domain.Oportunidade;
import br.edu.unit.unihub.domain.enums.StatusOportunidade;
import br.edu.unit.unihub.repository.OportunidadeRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;

/**
 * Rotina diária: encerra inscrições vencidas (RN05) e emite lembretes de prazo
 * para alunos compatíveis ainda não inscritos (RF14).
 */
@Component
public class RotinaDiaria {

    private static final Logger log = LoggerFactory.getLogger(RotinaDiaria.class);

    private final OportunidadeRepository oportunidades;
    private final NotificacaoService notificacoes;

    public RotinaDiaria(OportunidadeRepository oportunidades, NotificacaoService notificacoes) {
        this.oportunidades = oportunidades;
        this.notificacoes = notificacoes;
    }

    @Scheduled(cron = "0 5 6 * * *", zone = "America/Sao_Paulo")
    @Transactional
    public void executar() {
        LocalDate hoje = LocalDate.now();

        List<Oportunidade> vencidas =
                oportunidades.findByStatusAndPrazoInscricaoBefore(StatusOportunidade.PUBLICADA, hoje);
        for (Oportunidade vaga : vencidas) {
            vaga.setStatus(StatusOportunidade.ENCERRADA);
            vaga.setEncerradoEm(Instant.now());
        }
        log.info("[rotina] {} oportunidade(s) encerrada(s) por prazo", vencidas.size());

        List<Oportunidade> proximas = oportunidades.publicadasAbertas(hoje).stream()
                .filter(vaga -> !vaga.getPrazoInscricao().isAfter(hoje.plusDays(3)))
                .toList();
        for (Oportunidade vaga : proximas) {
            notificacoes.notificarEncerramentoProximo(vaga);
        }
        log.info("[rotina] {} oportunidade(s) com prazo próximo", proximas.size());
    }
}
