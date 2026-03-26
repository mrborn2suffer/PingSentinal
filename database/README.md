# Database (MySQL)

PingSentinel uses **MySQL 8** for persistence. The canonical way to run it locally is Docker from the repository root:

```bash
cd /home/Vaibhav/Projects/PingSentinal
docker compose up -d mysql
```

- **Host:** `localhost`
- **Port:** `3306`
- **Database:** `pingsentinel`
- **User / password:** `pingsentinel` / `pingsentinel`
- **Root password (container only):** `pingsentinel-root`

Schema and the demo account are applied by **Flyway** when the Spring Boot app starts (`pingsentinel-backend/src/main/resources/db/migration/`).

To inspect data with the MySQL CLI (if installed):

```bash
mysql -h 127.0.0.1 -P 3306 -u pingsentinel -ppingsentinel pingsentinel
```

If you previously used PostgreSQL, remove old containers/volumes and bring MySQL up fresh so Flyway can run the MySQL migrations on an empty database.
