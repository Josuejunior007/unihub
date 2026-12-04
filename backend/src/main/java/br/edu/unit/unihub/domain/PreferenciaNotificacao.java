package br.edu.unit.unihub.domain;

import br.edu.unit.unihub.domain.enums.TipoOportunidade;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.OneToOne;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.LinkedHashSet;
import java.util.Set;
import java.util.UUID;

@Entity
@Table(name = "preferencias_notificacao",
        uniqueConstraints = @UniqueConstraint(name = "uk_preferencias_usuario", columnNames = "usuario_id"))
@Getter
@Setter
@NoArgsConstructor
public class PreferenciaNotificacao {

    @Id
    @GeneratedValue
    private UUID id;

    @OneToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "usuario_id", nullable = false)
    private Usuario usuario;

    @Column(nullable = false)
    private boolean push = true;

    @Column(nullable = false)
    private boolean email = true;

    @Column(nullable = false)
    private boolean telegram = true;

    @Column(name = "telegram_chat_id", length = 40)
    private String telegramChatId;

    @ElementCollection
    @CollectionTable(name = "preferencia_tipos", joinColumns = @JoinColumn(name = "preferencia_id"))
    @Enumerated(EnumType.STRING)
    @Column(name = "valor", nullable = false, length = 30)
    private Set<TipoOportunidade> tiposInteresse = new LinkedHashSet<>();
}
