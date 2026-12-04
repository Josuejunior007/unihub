package br.edu.unit.unihub.integration;

/** Porta de mensagens via Telegram Bot API. */
public interface TelegramSender {

    void enviar(String chatId, String texto);
}
