# PingSentinel Backend

## Run locally

Start dependencies (MySQL on `3306` and MailHog):

```bash
cd /home/Vaibhav/Projects/PingSentinal
docker compose up -d
```

If the backend fails to connect to **localhost:3306**, MySQL is not running or port `3306` is in use. The app will not start until the database accepts connections (Flyway runs on startup).

Run the backend:

```bash
cd pingsentinel-backend
mvn spring-boot:run
```

Backend runs on `http://localhost:8081`.

Swagger UI: `http://localhost:8081/swagger-ui/index.html`

## Demo login

Use HTTP Basic auth:

- email: `demo@pingsentinel.dev`
- password: `demo`

Mail (alerts) is captured in MailHog:

- UI: `http://localhost:8025`

