include .env

build:
	docker-compose --env-file .env build

up:
	docker-compose --env-file .env up -d

down:
	docker-compose --env-file .env down

logs:
	docker-compose --env-file .env logs -f

ps:
	docker-compose --env-file .env ps

ups:
	docker-compose --env-file .env up --build -d

prisma-reset:
	docker exec -it oss-chatbot-backend-${TAG} npx prisma migrate reset

prisma-seed:
	docker exec -it oss-chatbot-backend-${TAG} npx prisma db seed

prisma-generate:
	docker exec -it oss-chatbot-backend-${TAG} npx prisma generate

prisma-migrate:
	docker exec -it oss-chatbot-backend-${TAG} npx prisma migrate deploy

bash:
	docker-compose --env-file .env exec backend sh