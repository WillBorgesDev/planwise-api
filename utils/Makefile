CONTAINER_NAME = planwise-api

# Executar comandos no container
exec:
	docker exec -it $(CONTAINER_NAME) /bin/sh -c "$(CMD)"

# Comandos de migração
migration-create-pgsql:
	$(MAKE) exec CMD="npm run typeorm -- migration:create ./src/database/pgsql/migrations/$(name)"
	$(MAKE) exec CMD="find ./src/database/pgsql/migrations/ -type f -name '*$(name)*' -exec chmod 777 {} \;"

migration-run-pgsql:
	$(MAKE) exec CMD="npm run typeorm -- migration:run -d ./src/database/pgsql/data-source.ts"

migration-revert-pgsql:
	$(MAKE) exec CMD="npm run typeorm -- migration:revert -d ./src/database/pgsql/data-source.ts"

migration-show-pgsql:
	$(MAKE) exec CMD="npm run typeorm -- migration:show -d ./src/database/pgsql/data-source.ts"

# Comandos de seed
seed-run-pgsql:
	$(MAKE) exec CMD="npm run seed:pgsql"


# Comandos de inicialização
start:
	docker-compose up

# Subir todos os containers (incluindo o consumidor)
start-all:
	docker-compose --profile consumer up

# Subir apenas o consumidor de filas
start-consumer:
	docker-compose --profile consumer up queue

install:
	cd .. && npm install && docker-compose up --build

stop:
	docker-compose down