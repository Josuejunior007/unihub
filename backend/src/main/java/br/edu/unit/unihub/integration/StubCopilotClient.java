package br.edu.unit.unihub.integration;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

import java.util.List;

/**
 * Adaptador determinístico do MVP: responde apenas com os metadados oficiais
 * fornecidos pelo backend e declara limitações (RN18). Sem chamadas externas.
 */
@Component
@ConditionalOnProperty(prefix = "unihub.copilot", name = "provedor",
        havingValue = "stub", matchIfMissing = true)
public class StubCopilotClient implements CopilotClient {

    @Override
    public Resposta responder(String pergunta, String dossieVaga) {
        if (dossieVaga == null || dossieVaga.isBlank()) {
            String texto = """
                    Posso ajudar com dúvidas sobre o UniHub: cadastro e login por CPF, perfil dinâmico, \
                    busca de oportunidades, inscrições, notificações e critérios de compatibilidade. \
                    Para questões regulamentares específicas de uma vaga, abra a página de detalhes da \
                    oportunidade — respondo com base nos metadados oficiais do edital.""";
            return new Resposta(texto, List.of(), false);
        }

        String texto = "Resumo com base nos metadados oficiais da oportunidade:\n\n"
                + dossieVaga
                + "\n\nEsta resposta usa exclusivamente os metadados cadastrados e o edital anexo. "
                + "Para interpretações regulamentares ou casos excepcionais, procure o responsável "
                + "pela vaga ou o COPEX.";
        return new Resposta(texto, List.of("Metadados oficiais da vaga", "Edital anexo"), false);
    }
}
