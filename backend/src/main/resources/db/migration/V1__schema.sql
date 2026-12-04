-- UniHub — schema inicial (PostgreSQL 15).
-- Dev/testes usam Hibernate create-drop; produção usa esta migração + validate.

CREATE TABLE usuarios (
    id               UUID PRIMARY KEY,
    cpf              VARCHAR(11)  NOT NULL,
    nome_completo    VARCHAR(150) NOT NULL,
    email            VARCHAR(180) NOT NULL,
    senha_hash       VARCHAR(100) NOT NULL,
    role             VARCHAR(20)  NOT NULL,
    status           VARCHAR(25)  NOT NULL,
    email_confirmado BOOLEAN      NOT NULL,
    criado_em        TIMESTAMP WITH TIME ZONE NOT NULL,
    atualizado_em    TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uk_usuarios_cpf   UNIQUE (cpf),
    CONSTRAINT uk_usuarios_email UNIQUE (email)
);

CREATE INDEX idx_usuarios_role ON usuarios (role);

CREATE TABLE perfis_aluno (
    id            UUID PRIMARY KEY,
    usuario_id    UUID         NOT NULL,
    curso         VARCHAR(40)  NOT NULL,
    periodo       INTEGER      NOT NULL,
    turno         VARCHAR(10)  NOT NULL,
    email_contato VARCHAR(180),
    atualizado_em TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uk_perfis_aluno_usuario UNIQUE (usuario_id),
    CONSTRAINT fk_perfis_aluno_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);

CREATE TABLE perfil_habilidades (
    perfil_id UUID        NOT NULL,
    valor     VARCHAR(60) NOT NULL,
    PRIMARY KEY (perfil_id, valor),
    CONSTRAINT fk_perfil_habilidades_perfil FOREIGN KEY (perfil_id) REFERENCES perfis_aluno (id)
);

CREATE TABLE perfil_areas (
    perfil_id UUID        NOT NULL,
    valor     VARCHAR(40) NOT NULL,
    PRIMARY KEY (perfil_id, valor),
    CONSTRAINT fk_perfil_areas_perfil FOREIGN KEY (perfil_id) REFERENCES perfis_aluno (id)
);

CREATE TABLE perfil_horarios (
    perfil_id UUID        NOT NULL,
    valor     VARCHAR(20) NOT NULL,
    PRIMARY KEY (perfil_id, valor),
    CONSTRAINT fk_perfil_horarios_perfil FOREIGN KEY (perfil_id) REFERENCES perfis_aluno (id)
);

CREATE TABLE perfil_experiencias (
    perfil_id UUID        NOT NULL,
    valor     VARCHAR(40) NOT NULL,
    PRIMARY KEY (perfil_id, valor),
    CONSTRAINT fk_perfil_experiencias_perfil FOREIGN KEY (perfil_id) REFERENCES perfis_aluno (id)
);

CREATE TABLE oportunidades (
    id                              UUID PRIMARY KEY,
    tipo                            VARCHAR(30)  NOT NULL,
    titulo                          VARCHAR(160) NOT NULL,
    descricao                       VARCHAR(4000) NOT NULL,
    periodo_min                     INTEGER,
    periodo_max                     INTEGER,
    vagas                           INTEGER      NOT NULL,
    prazo_inscricao                 DATE         NOT NULL,
    edital_url                      VARCHAR(500),
    orientacoes_candidatura_externa VARCHAR(4000),
    status                          VARCHAR(20)  NOT NULL,
    responsavel_id                  UUID         NOT NULL,
    parecer_copex                   VARCHAR(2000),
    versao_homologada               VARCHAR(8000),
    criado_em                       TIMESTAMP WITH TIME ZONE NOT NULL,
    atualizado_em                   TIMESTAMP WITH TIME ZONE NOT NULL,
    publicado_em                    TIMESTAMP WITH TIME ZONE,
    encerrado_em                    TIMESTAMP WITH TIME ZONE,
    CONSTRAINT fk_oportunidades_responsavel FOREIGN KEY (responsavel_id) REFERENCES usuarios (id)
);

CREATE INDEX idx_oportunidades_status_prazo ON oportunidades (status, prazo_inscricao);
CREATE INDEX idx_oportunidades_responsavel ON oportunidades (responsavel_id);

CREATE TABLE oportunidade_cursos (
    oportunidade_id UUID        NOT NULL,
    valor           VARCHAR(40) NOT NULL,
    PRIMARY KEY (oportunidade_id, valor),
    CONSTRAINT fk_oportunidade_cursos_vaga FOREIGN KEY (oportunidade_id) REFERENCES oportunidades (id)
);

CREATE TABLE oportunidade_habilidades (
    oportunidade_id UUID        NOT NULL,
    valor           VARCHAR(60) NOT NULL,
    PRIMARY KEY (oportunidade_id, valor),
    CONSTRAINT fk_oportunidade_habilidades_vaga FOREIGN KEY (oportunidade_id) REFERENCES oportunidades (id)
);

CREATE TABLE oportunidade_areas (
    oportunidade_id UUID        NOT NULL,
    valor           VARCHAR(40) NOT NULL,
    PRIMARY KEY (oportunidade_id, valor),
    CONSTRAINT fk_oportunidade_areas_vaga FOREIGN KEY (oportunidade_id) REFERENCES oportunidades (id)
);

CREATE TABLE oportunidade_horarios (
    oportunidade_id UUID        NOT NULL,
    valor           VARCHAR(20) NOT NULL,
    PRIMARY KEY (oportunidade_id, valor),
    CONSTRAINT fk_oportunidade_horarios_vaga FOREIGN KEY (oportunidade_id) REFERENCES oportunidades (id)
);

CREATE TABLE oportunidade_experiencias (
    oportunidade_id UUID        NOT NULL,
    valor           VARCHAR(40) NOT NULL,
    PRIMARY KEY (oportunidade_id, valor),
    CONSTRAINT fk_oportunidade_experiencias_vaga FOREIGN KEY (oportunidade_id) REFERENCES oportunidades (id)
);

CREATE TABLE inscricoes (
    id                       UUID PRIMARY KEY,
    oportunidade_id          UUID        NOT NULL,
    aluno_id                 UUID        NOT NULL,
    status                   VARCHAR(20) NOT NULL,
    justificativa_cancelamento VARCHAR(500),
    parecer_avaliacao        VARCHAR(500),
    avaliador_id             UUID,
    criado_em                TIMESTAMP WITH TIME ZONE NOT NULL,
    atualizado_em            TIMESTAMP WITH TIME ZONE NOT NULL,
    cancelada_em             TIMESTAMP WITH TIME ZONE,
    avaliada_em              TIMESTAMP WITH TIME ZONE,
    CONSTRAINT fk_inscricoes_oportunidade FOREIGN KEY (oportunidade_id) REFERENCES oportunidades (id),
    CONSTRAINT fk_inscricoes_aluno FOREIGN KEY (aluno_id) REFERENCES usuarios (id),
    CONSTRAINT fk_inscricoes_avaliador FOREIGN KEY (avaliador_id) REFERENCES usuarios (id)
);

CREATE INDEX idx_inscricoes_aluno ON inscricoes (aluno_id);
CREATE INDEX idx_inscricoes_oportunidade ON inscricoes (oportunidade_id);

CREATE TABLE notificacoes (
    id         UUID PRIMARY KEY,
    usuario_id UUID         NOT NULL,
    titulo     VARCHAR(160) NOT NULL,
    mensagem   VARCHAR(1000) NOT NULL,
    link       VARCHAR(300),
    canal      VARCHAR(20)  NOT NULL,
    lida       BOOLEAN      NOT NULL,
    criada_em  TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_notificacoes_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);

CREATE INDEX idx_notificacoes_usuario ON notificacoes (usuario_id, criada_em);

CREATE TABLE preferencias_notificacao (
    id                UUID PRIMARY KEY,
    usuario_id        UUID    NOT NULL,
    push              BOOLEAN NOT NULL,
    email             BOOLEAN NOT NULL,
    telegram          BOOLEAN NOT NULL,
    telegram_chat_id  VARCHAR(40),
    CONSTRAINT uk_preferencias_usuario UNIQUE (usuario_id),
    CONSTRAINT fk_preferencias_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);

CREATE TABLE preferencia_tipos (
    preferencia_id UUID        NOT NULL,
    valor          VARCHAR(30) NOT NULL,
    PRIMARY KEY (preferencia_id, valor),
    CONSTRAINT fk_preferencia_tipos_preferencia FOREIGN KEY (preferencia_id) REFERENCES preferencias_notificacao (id)
);

CREATE TABLE tokens_acesso (
    id         UUID PRIMARY KEY,
    usuario_id UUID        NOT NULL,
    tipo       VARCHAR(30) NOT NULL,
    hash       VARCHAR(64) NOT NULL,
    expira_em  TIMESTAMP WITH TIME ZONE NOT NULL,
    usado_em   TIMESTAMP WITH TIME ZONE,
    criado_em  TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT uk_tokens_acesso_hash UNIQUE (hash),
    CONSTRAINT fk_tokens_acesso_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);

CREATE INDEX idx_tokens_acesso_hash ON tokens_acesso (hash);

CREATE TABLE acessos (
    id         UUID PRIMARY KEY,
    usuario_id UUID NOT NULL,
    em         TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT fk_acessos_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios (id)
);

CREATE INDEX idx_acessos_em ON acessos (em);
