## Autenticación centralizada con Passport.js

## Plataforma de Eventos e Inscripciones

### Descripción

En esta etapa del proyecto se refactoriza el sistema de autenticación existente incorporando **Passport.js**.

El objetivo principal no es modificar el comportamiento externo de la API, sino reorganizar internamente la autenticación para centralizarla mediante estrategias de Passport.

La API continúa utilizando:

* Node.js
* Express
* MongoDB
* Mongoose
* JWT
* Cookies HTTP Only
* bcrypt
* Passport.js

La arquitectura mantiene separadas las responsabilidades de **Routes, Passport Strategies, Controllers, DAO, DTO y Models**.

---

# Objetivos

La implementación tiene como objetivos:

* Centralizar la autenticación mediante Passport.js.
* Implementar una estrategia de registro.
* Implementar una estrategia de login.
* Implementar una estrategia `current` para validar el JWT.
* Mantener el JWT dentro de una cookie HTTP Only.
* Mantener la separación entre DAO y DTO.
* Evitar que Passport genere directamente el JWT.
* Mantener las rutas existentes de la API.
* Preparar la arquitectura para incorporar futuros proveedores de autenticación como Google o GitHub.
* Mantener las credenciales y configuraciones sensibles fuera del código fuente.

---

# Arquitectura

La autenticación sigue el siguiente flujo:

```text
CLIENTE
   │
   ▼
ROUTE
   │
   ▼
PASSPORT
   │
   ▼
STRATEGY
   │
   ▼
DAO
   │
   ▼
MODEL
   │
   ▼
MONGODB
```

Después de una autenticación exitosa:

```text
PASSPORT
   │
   ▼
req.user
   │
   ▼
CONTROLLER
   │
   ├── genera JWT
   │
   ├── configura COOKIE
   │
   └── genera respuesta
           │
           ▼
         DTO
           │
           ▼
        CLIENTE
```

---

# Responsabilidades

## Routes

Las rutas definen los endpoints disponibles y delegan la autenticación a Passport.

Ejemplo conceptual:

```text
POST /api/sessions/login
        │
        ▼
passport.authenticate("login")
        │
        ▼
login controller
```

Las rutas no contienen la lógica de autenticación.

---

## Passport Strategies

Las estrategias contienen la lógica necesaria para autenticar al usuario.

Se implementan tres estrategias:

### `register`

Se encarga de:

* Validar los datos recibidos.
* Normalizar el email.
* Verificar que el usuario no exista.
* Hashear la contraseña.
* Crear el usuario mediante el DAO.
* Devolver el usuario autenticado mediante `done()`.

### `login`

Se encarga de:

* Buscar el usuario mediante el DAO.
* Comparar la contraseña utilizando bcrypt.
* Rechazar credenciales inválidas.
* Entregar el usuario autenticado mediante `done()`.

### `current`

Se encarga de:

* Extraer el JWT desde la cookie.
* Validar el token.
* Obtener el usuario correspondiente.
* Dejar el usuario disponible en `req.user`.

---

# DAO

El DAO mantiene aislado el acceso a la persistencia.

Passport no debería realizar directamente operaciones como:

```javascript
User.findOne(...)
```

o:

```javascript
User.create(...)
```

En su lugar, la estrategia utiliza métodos del DAO.

Conceptualmente:

```text
Passport Strategy
       │
       ▼
      DAO
       │
       ▼
    Model
       │
       ▼
   MongoDB
```

Esto permite cambiar la implementación de persistencia sin modificar la lógica de autenticación.

---

# DTO

Los DTO permiten controlar la información que sale del sistema.

Un usuario puede contener información sensible:

```json
{
  "_id": "...",
  "email": "ana@mail.com",
  "password": "$2b$10$...",
  "role": "user"
}
```

Pero la contraseña nunca debe enviarse al cliente.

Por eso el DTO transforma la información:

```text
USER COMPLETO
     │
     ▼
    DTO
     │
     ▼
{
   id,
   email,
   role
}
```

La respuesta de `/current` debe ser:

```json
{
  "status": "success",
  "payload": {
    "id": "665f2a...",
    "email": "ana@mail.com",
    "role": "user"
  }
}
```

Nunca se debe incluir `password`.

---

# Controller

El controller administra la respuesta HTTP.

En el caso del login, después de que Passport autentica correctamente al usuario:

```text
Passport
   │
   ▼
req.user
   │
   ▼
Controller
   │
   ├── genera JWT
   │
   └── crea cookie
```

Passport **no genera el JWT**.

El JWT es responsabilidad del controller o de una utilidad dedicada para generación de tokens.

---

# Estrategia de Registro

Endpoint:

```http
POST /api/sessions/register
```

Flujo:

```text
CLIENTE
   │
   ▼
REGISTER
   │
   ▼
PASSPORT
   │
   ▼
register strategy
   │
   ├── validar datos
   │
   ├── normalizar email
   │
   ├── consultar DAO
   │
   ├── verificar unicidad
   │
   ├── hashear password
   │
   └── crear usuario mediante DAO
   │
   ▼
CONTROLLER
   │
   ▼
RESPUESTA
```

El rol asignado durante el registro debe ser el rol por defecto.

El cliente no debe poder enviar arbitrariamente:

```json
{
  "role": "admin"
}
```

para convertirse en administrador.

---

# Estrategia de Login

Endpoint:

```http
POST /api/sessions/login
```

Flujo:

```text
CLIENTE
   │
   ▼
email + password
   │
   ▼
PASSPORT
   │
   ▼
login strategy
   │
   ▼
DAO
   │
   ▼
buscar usuario
   │
   ▼
bcrypt.compare()
   │
   ├───────────────┐
   │               │
   ▼               ▼
válido          inválido
   │               │
   ▼               ▼
req.user       401
   │
   ▼
CONTROLLER
   │
   ├── genera JWT
   │
   └── setea cookie
   │
   ▼
200
```

Las credenciales inválidas deben devolver un mensaje genérico:

```json
{
  "status": "error",
  "message": "Credenciales inválidas"
}
```

No se debe indicar si el email existe pero la contraseña es incorrecta.

---

# JWT y Cookie

Después de un login exitoso se genera un JWT.

El token se almacena en una cookie:

```text
currentUser
```

La cookie debe utilizar:

```text
HttpOnly
```

Esto evita que JavaScript del navegador pueda acceder directamente al token mediante `document.cookie`.

Conceptualmente:

```text
LOGIN
  │
  ▼
Passport autentica
  │
  ▼
req.user
  │
  ▼
Controller
  │
  ▼
JWT
  │
  ▼
Cookie currentUser
```

---

# Estrategia Current

Endpoint:

```http
GET /api/sessions/current
```

La estrategia `current` obtiene el JWT desde la cookie.

```text
REQUEST
   │
   ▼
Cookie currentUser
   │
   ▼
JWT
   │
   ▼
Passport
   │
   ▼
validación de firma
   │
   ├───────────────┐
   │               │
   ▼               ▼
válido          inválido
   │               │
   ▼               ▼
buscar usuario    401
   │
   ▼
req.user
   │
   ▼
Controller
   │
   ▼
DTO
   │
   ▼
respuesta
```

Respuesta exitosa:

```json
{
  "status": "success",
  "payload": {
    "id": "665f2a...",
    "email": "ana@mail.com",
    "role": "user"
  }
}
```

La contraseña no debe formar parte de la respuesta.

---

# Logout

Endpoint:

```http
POST /api/sessions/logout
```

El logout no necesita Passport.

Su responsabilidad es eliminar la cookie:

```text
currentUser
```

Flujo:

```text
CLIENTE
   │
   ▼
POST /logout
   │
   ▼
Controller
   │
   ▼
clearCookie()
   │
   ▼
200
```

---

# Variables de Entorno

La aplicación utiliza variables de entorno para separar la configuración del código fuente.

Ejemplo:

```env
PORT=3000

MONGO_URL=

JWT_SECRET=

JWT_EXPIRES_IN=1h
```

Las variables sensibles no deben subirse al repositorio.

El archivo:

```text
.env
```

debe estar incluido en `.gitignore`.

En cambio:

```text
.env.example
```

sí debe subirse para documentar qué variables necesita la aplicación.

---

# Variables principales

| Variable         | Uso                                       |
| ---------------- | ----------------------------------------- |
| `PORT`           | Puerto donde se ejecuta Express           |
| `MONGO_URL`      | URL de conexión a MongoDB                 |
| `JWT_SECRET`     | Clave utilizada para firmar y validar JWT |
| `JWT_EXPIRES_IN` | Tiempo de expiración del token            |

---

# Preparación para futuros Providers

La configuración de Passport se encuentra centralizada en:

```text
src/config/passport.config.js
```

Actualmente contiene las estrategias:

```text
register
login
current
```

Esta organización permite incorporar posteriormente estrategias como:

```text
Google
GitHub
Facebook
Otros proveedores OAuth
```

sin tener que modificar `app.js` para cada nueva estrategia.

Conceptualmente:

```text
passport.config.js
        │
        ├── register
        ├── login
        ├── current
        ├── Google
        ├── GitHub
        └── futuras estrategias
```

---

# Rutas implementadas

| Método | Endpoint                 | Estrategia | Descripción                 |
| ------ | ------------------------ | ---------- | --------------------------- |
| POST   | `/api/sessions/register` | `register` | Registrar usuario           |
| POST   | `/api/sessions/login`    | `login`    | Autenticar usuario          |
| GET    | `/api/sessions/current`  | `current`  | Obtener usuario autenticado |
| POST   | `/api/sessions/logout`   | Ninguna    | Eliminar cookie             |

---

# Casos de prueba

Antes de entregar se deben verificar los siguientes escenarios.

## 1. Registro exitoso

```text
register
   ↓
usuario creado
   ↓
201
```

---

## 2. Email duplicado

```text
register
   ↓
email existente
   ↓
error
```

---

## 3. Login exitoso

```text
login
   ↓
Passport
   ↓
credenciales válidas
   ↓
JWT
   ↓
cookie currentUser
   ↓
200
```

---

## 4. Login con credenciales inválidas

```text
login
   ↓
Passport
   ↓
credenciales inválidas
   ↓
401
```

Respuesta:

```json
{
  "status": "error",
  "message": "Credenciales inválidas"
}
```

---

## 5. Current con cookie válida

```text
current
   ↓
JWT válido
   ↓
req.user
   ↓
DTO
   ↓
200
```

---

## 6. Current sin cookie

```text
current
   ↓
sin JWT
   ↓
401
```

---

## 7. Current con token manipulado

```text
current
   ↓
JWT modificado
   ↓
firma inválida
   ↓
401
```

---

## 8. Logout

```text
logout
   ↓
clearCookie()
   ↓
200
```

Luego:

```text
current
   ↓
sin cookie
   ↓
401
```

---

# Estructura final

```text
src/
│
├── app.js
│
├── config/
│   └── passport.config.js
│
├── controllers/
│   └── sessions.controller.js
│
├── dao/
│   └── user.dao.js
│
├── dto/
│   └── user.dto.js
│
├── models/
│   └── User.js
│
├── routes/
│   └── sessions.router.js
│
└── utils/
    ├── hash.js
    └── jwt.js

.env
.env.example
.gitignore
package.json
README.md
```

---

# Principio arquitectónico

La incorporación de Passport no elimina la arquitectura existente.

Passport se integra dentro de ella.

```text
                    CLIENTE
                       │
                       ▼
                     ROUTE
                       │
                       ▼
                   PASSPORT
                       │
                       ▼
                   STRATEGY
                       │
                       ▼
                      DAO
                       │
                       ▼
                     MODEL
                       │
                       ▼
                   MONGODB

                       │
                       ▼

                     DTO
                       │
                       ▼
                  CONTROLLER
                       │
                       ▼
                    CLIENTE
```

La responsabilidad de cada componente permanece separada:

* **Route:** define el endpoint.
* **Passport:** ejecuta la estrategia de autenticación.
* **Strategy:** contiene la lógica específica de autenticación.
* **DAO:** administra el acceso a datos.
* **Model:** representa la estructura persistida.
* **DTO:** controla los datos que se exponen.
* **Controller:** coordina la respuesta HTTP.
* **JWT:** representa la identidad autenticada.
* **Cookie:** transporta el JWT hacia el servidor.

---

# Seguridad

No se deben subir al repositorio:

```text
.env
node_modules/
credenciales
passwords
JWT_SECRET
```

El repositorio debe contener:

```text
.env.example
.gitignore
README.md
package.json
código fuente
```

---

# Resultado esperado

La API mantiene el mismo contrato externo utilizado en la etapa anterior, pero internamente cuenta con una arquitectura de autenticación más organizada y preparada para crecer.

El principal cambio consiste en centralizar la autenticación mediante Passport.js sin mezclar responsabilidades entre rutas, estrategias, persistencia, transformación de datos y respuestas HTTP.

Passport

"Passport decide si la autenticación es válida."

DAO

"El DAO es quien nos permite acceder a los datos sin que Passport conozca MongoDB."

 DTO

"El DTO decide qué información del usuario puede salir hacia afuera."

 Controller

"El controller recibe el usuario autenticado y se encarga de construir la respuesta y generar el JWT."

PASSPORT ≠ DAO ≠ DTO ≠ CONTROLLER
Cada uno tiene una responsabilidad.

La estrategia de GitHub con Passport se basa en OAuth 2.0: tu aplicación no recibe la contraseña de GitHub. GitHub autentica al usuario y luego devuelve información autorizada a tu aplicación.

GitHub autentica. Nuestra aplicación decide qué hacer con ese usuario.

OAuth y Passport nos permiten delegar la autenticación en un proveedor externo sin entregar ni almacenar las credenciales de ese proveedor. Nuestra aplicación recibe una identidad validada por GitHub y, a partir de ella, establece su propio contexto de seguridad."

Esto es importante arquitectónicamente porque desacoplamos la identidad externa de nuestra lógica interna. GitHub puede ser el proveedor de identidad, pero nuestra aplicación sigue siendo responsable de administrar al usuario, sus roles, permisos y acceso a nuestros recursos.

Por eso Passport funciona como una capa de integración: nos permite incorporar diferentes mecanismos de autenticación sin contaminar nuestros controllers, routers o acceso a datos.

Y una vez autenticado el usuario, podemos continuar utilizando nuestro propio mecanismo de sesión o JWT para que las siguientes solicitudes sean reconocidas por nuestra API.

Paso 1. Instalar : npm install passport-github2
Paso 2.Entrá a GitHub.Iniciá sesión con tu cuenta.
Paso 3.En GitHub: Tu foto de perfil → Settings → Developer settings → OAuth Apps
Paso 4. OAuth Apps → New OAuth App. GitHub puede mostrar “Register a new application” si todavía no tenés ninguna
Paso 5. Rellenar Formulario:
Application name: Plataforma de Eventos
Homepage URL: http://localhost:8080
Application description:
Authorization callback URL:http://localhost:8080/api/sessions/github/callback
Paso 6. Register Application
Una vez creada vas a obtener Client ID y Client Secret que debes copiar en tu .env

El Client ID identifica nuestra aplicación frente a GitHub. El Client Secret permite demostrar que quien está realizando la operación es realmente nuestra aplicación. Por eso las credenciales de OAuth pertenecen a la configuración del entorno y no al código fuente.
