# Foro DUOC — Frontend

Frontend en **Angular 22** del sistema de foros del curso Desarrollo FullStack III (DUOC UC). Consume dos microservicios Spring Boot:

| Microservicio | Puerto local | Rutas que usa el front |
|---|---|---|
| `ms-usuarios` | 8081 | `/api/auth/login`, `/api/usuarios` |
| `ms-foro` | 8082 | `/api/categorias`, `/api/temas` |

## Funcionalidades

- Registro e inicio de sesión de usuarios.
- Listado de temas con filtro por categoría y búsqueda por título.
- Detalle del tema con sus comentarios.
- Crear temas y comentar (solo con sesión iniciada).
- Eliminar temas (el autor, un moderador o un administrador).

## Ejecutar en local

Requisitos: Node.js 24 y los dos microservicios corriendo.

```bash
npm install
npx ng serve
```

Abrir http://localhost:4200. En desarrollo el front llama directamente a `localhost:8081` y `localhost:8082` (ver `src/environments/environment.development.ts`).

## Pruebas unitarias y cobertura

Las pruebas usan **Vitest** y la cobertura **v8**. El mínimo exigido es **80 %** en sentencias, ramas, funciones y líneas (`coverageThresholds` en `angular.json`); si no se cumple, el comando falla.

```bash
npx ng test --watch=false --coverage
```

El reporte queda en `coverage/foro-front/` (HTML y `lcov.info`).

## Análisis con SonarQube

Se analiza con SonarQube local (Docker) usando `sonar-project.properties`, que toma la cobertura desde `coverage/foro-front/lcov.info`. El token se entrega solo como variable de entorno, nunca en archivos:

```powershell
npx ng test --watch=false --coverage
$env:SONAR_TOKEN = "<token>"
npx @sonar/scan
```

## CI/CD con GitHub Actions

El workflow `.github/workflows/ci-cd.yml` se ejecuta en cada push a `main`:

1. **test**: instala dependencias y ejecuta las pruebas con cobertura; falla si baja del 80 %.
2. **publish**: construye la imagen Docker y la publica en Amazon ECR (`foro-front`).
3. **deploy-ec2**: despliega la imagen en la instancia EC2 mediante AWS Systems Manager.

Secretos requeridos: `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`.
Variables requeridas: `AWS_REGION`, `EC2_INSTANCE_ID`.

## Despliegue en AWS

- `Dockerfile`: compila Angular y lo sirve con Nginx (puerto 80 del contenedor, publicado en el 4000 del host).
- `ec2/foro-ec2-stack.yml`: plantilla CloudFormation de la instancia EC2. Su Nginx enruta `/api/auth` y `/api/usuarios` a `ms-usuarios` (8081), `/api/temas` y `/api/categorias` a `ms-foro` (8082) y el resto al front (4000).
- `ec2/deploy-to-instance.sh` y `ec2/deploy-frontend.sh`: despliegue vía SSM con verificación y rollback.