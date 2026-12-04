package br.edu.unit.unihub.config;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

import javax.sql.DataSource;
import java.sql.Connection;
import java.sql.ResultSet;
import java.sql.Statement;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Garante que as migrações Flyway de produção aplicam o schema e que o mapeamento
 * JPA passa em {@code ddl-auto: validate} (ADR-01).
 */
@SpringBootTest(properties = {
        "spring.flyway.enabled=true",
        "spring.jpa.hibernate.ddl-auto=validate",
        "unihub.seed-demo=false"
})
@ActiveProfiles("test")
class SchemaMigrationTest {

    @Autowired
    private DataSource dataSource;

    @Test
    @DisplayName("Flyway aplica V1 e o schema valida contra as entidades")
    void migracoesAplicadas() throws Exception {
        try (Connection conexao = dataSource.getConnection();
             Statement comando = conexao.createStatement();
             ResultSet resultado = comando.executeQuery(
                     "select count(*) from flyway_schema_history where success = true")) {
            assertThat(resultado.next()).isTrue();
            assertThat(resultado.getInt(1)).isGreaterThanOrEqualTo(1);
        }
    }
}
