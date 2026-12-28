# academia-spring


## Banco de dados

O esquema é versionado com Flyway, em `backend/src/main/resources/db/migration`, e as migrations rodam quando o backend sobe.

- Nova alteração: crie um arquivo `VAAAA_MM_DD_NNNNNN__descricao.sql` com versão maior que a última. Não edite uma migration já aplicada.
- Recomeçar do zero (apaga todos os dados), com o backend parado, dentro de `backend/`:
  `dropdb -h localhost -U <usuario> academia && createdb -h localhost -U <usuario> academia && ./mvnw spring-boot:run`
