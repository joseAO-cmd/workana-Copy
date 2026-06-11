# Documentación de Proyecto MVP Workana - Diccionario de Datos & Sprints

Este documento contiene el diccionario de datos de la base de datos PostgreSQL integrada con Prisma, la descripción del diagrama de relaciones de Supabase y un resumen explicativo de cada uno de los 5 Sprints de desarrollo.

---

## 1. Diccionario de Datos (Base de Datos PostgreSQL)

### Tabla: `User`
Almacena las cuentas de usuario, sus roles principales y credenciales de autenticación.

| Campo | Tipo de Datos | Constraints / Atributos | Relación / Referencia | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `@id`, `@default(uuid())` | - | Identificador único de usuario. |
| `name` | `String?` | Opcional | - | Nombre completo del usuario o empresa. |
| `email` | `String` | `@unique` | - | Correo electrónico de inicio de sesión. |
| `password`| `String` | Obligatorio | - | Contraseña encriptada (hashing con bcrypt). |
| `role` | `Role (Enum)` | `@default(FREELANCER)` | - | Rol de usuario: `CLIENT` (Cliente) o `FREELANCER` (Freelancer). |
| `createdAt`| `DateTime` | `@default(now())` | - | Fecha y hora de creación de la cuenta. |
| `updatedAt`| `DateTime` | `@updatedAt` | - | Fecha de última modificación del registro. |

---

### Tabla: `Profile`
Detalla el perfil profesional de los freelancers o la descripción corporativa de las empresas clientes.

| Campo | Tipo de Datos | Constraints / Atributos | Relación / Referencia | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `@id`, `@default(uuid())` | - | Identificador único del perfil. |
| `userId` | `String` | `@unique`, Obligatorio | `User(id)` (Cascade) | Referencia al usuario dueño del perfil. Relación 1:1. |
| `title` | `String?` | Opcional | - | Título profesional (ej. "Desarrollador Fullstack") o cargo corporativo. |
| `bio` | `String?` | Opcional | - | Biografía profesional o descripción de empresa. |
| `skills` | `String[]` | Array de Strings | - | Habilidades/Tecnologías del profesional (ej. React, Node). |
| `hourlyRate`| `Float?` | Opcional | - | Tarifa por hora cobrada en dólares (USD). |
| `createdAt`| `DateTime` | `@default(now())` | - | Fecha de creación del perfil. |
| `updatedAt`| `DateTime` | `@updatedAt` | - | Fecha de última edición del perfil. |

---

### Tabla: `Project`
Contiene las publicaciones de proyectos creadas por clientes y las asignaciones finales de freelancers.

| Campo | Tipo de Datos | Constraints / Atributos | Relación / Referencia | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `@id`, `@default(uuid())` | - | Identificador único del proyecto. |
| `title` | `String` | Obligatorio | - | Título descriptivo del proyecto. |
| `description`| `String` | Obligatorio | - | Explicación detallada del alcance y requisitos. |
| `budget` | `Float` | Obligatorio | - | Presupuesto máximo dispuesto a pagar (USD). |
| `category` | `String` | Obligatorio | - | Categoría del proyecto (ej: "Desarrollo Web & IT"). |
| `status` | `ProjectStatus` | `@default(OPEN)` | - | Estados: `OPEN` (Abierto), `IN_PROGRESS` (Contratado), `DELIVERED` (Entregado), `COMPLETED` (Finalizado), `CANCELLED` (Cancelado). |
| `clientId` | `String` | Obligatorio | `User(id)` (Cascade) | Cliente que publicó el proyecto. Relación 1:N. |
| `freelancerId`| `String?` | Opcional | `User(id)` | Freelancer contratado para el proyecto. Relación 1:N. |
| `createdAt`| `DateTime` | `@default(now())` | - | Fecha de publicación del proyecto. |
| `updatedAt`| `DateTime` | `@updatedAt` | - | Fecha de última modificación del proyecto. |

---

### Tabla: `Bid`
Almacena las ofertas y propuestas enviadas por freelancers a los proyectos abiertos.

| Campo | Tipo de Datos | Constraints / Atributos | Relación / Referencia | Descripción |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `String (UUID)` | `@id`, `@default(uuid())` | - | Identificador único de la propuesta. |
| `projectId`| `String` | Obligatorio | `Project(id)` (Cascade)| Proyecto al que pertenece la oferta. Relación 1:N. |
| `freelancerId`| `String` | Obligatorio | `User(id)` (Cascade) | Freelancer que postula la oferta. Relación 1:N. |
| `proposalText`| `String` | Obligatorio | - | Carta de presentación/propuesta comercial del freelancer. |
| `amount` | `Float` | Obligatorio | - | Precio ofertado por realizar el trabajo (USD). |
| `deliveryDays`| `Int` | Obligatorio | - | Plazo de entrega de la propuesta estimado en días. |
| `status` | `BidStatus` | `@default(PENDING)` | - | Estados de la oferta: `PENDING` (Pendiente), `ACCEPTED` (Aceptada), `REJECTED` (Rechazada). |
| `createdAt`| `DateTime` | `@default(now())` | - | Fecha de postulación de la oferta. |
| `updatedAt`| `DateTime` | `@updatedAt` | - | Fecha de última edición de la propuesta. |

---

## 2. Diagrama de Relaciones de la Base de Datos

El diagrama entidad-relación en Supabase se estructura a través de las siguientes conexiones lógicas:

```mermaid
erDiagram
    USER ||--|| PROFILE : "tiene un (userId)"
    USER ||--o{ PROJECT : "publica muchos (clientId)"
    USER ||--o{ PROJECT : "trabaja en muchos (freelancerId)"
    USER ||--o{ BID : "envía muchas (freelancerId)"
    PROJECT ||--o{ BID : "recibe muchas (projectId)"
```

* **User <-> Profile (1:1)**: Un usuario cuenta con un único perfil profesional asociado por `userId` que se elimina en cascada (`onDelete: Cascade`) si el usuario es removido.
* **User (Cliente) -> Project (1:N)**: Un cliente puede publicar múltiples proyectos. La relación se define por `clientId`.
* **User (Freelancer) -> Project (1:N)**: Un freelancer puede ser contratado para múltiples proyectos. La relación opcional se define por `freelancerId`.
* **Project -> Bid (1:N)**: Un proyecto recibe múltiples propuestas comerciales de freelancers de forma simultánea. Al eliminar un proyecto, sus ofertas asociadas se eliminan en cascada.
* **User (Freelancer) -> Bid (1:N)**: Un freelancer puede enviar múltiples ofertas en diferentes proyectos.

---

## 3. Resumen de los Sprints de Desarrollo

### Sprint 1: Configuración de Proyecto y Autenticación
* **Logros**: Setup del framework Next.js, integración de Tailwind CSS v4 para el estilado y configuración de Prisma conectado a Supabase en PostgreSQL. Se implementó la autenticación con NextAuth/Auth.js mediante credenciales seguras (hashing con bcrypt), y se crearon las interfaces responsivas y adaptativas para Login y Registro (`/login`, `/register`).

### Sprint 2: Dashboard y Perfiles de Usuario
* **Logros**: Creación del panel de control o Dashboard dinámico diferenciado según el rol del usuario autenticado (Clientes visualizan sus proyectos activos y las propuestas recibidas; Freelancers visualizan sugerencias de trabajo y sus propuestas enviadas). Se crearon las APIs y pantallas de configuración de perfil (`/profile`) con campos adaptados por rol y las vistas de perfiles públicos (`/profile/[id]`).

### Sprint 3: Publicación y Búsqueda de Proyectos
* **Logros**: Implementación del formulario dinámico de publicación de proyectos para Clientes (`/projects/create`), configurado para validar campos en cliente y servidor. Para los Freelancers se implementó el portal interactivo de búsqueda de proyectos (`/projects`) con barra de búsqueda por texto y filtros laterales avanzados por categoría y presupuesto.

### Sprint 4: Propuestas y Contratación
* **Logros**: Creación de la página detallada de proyectos (`/projects/[id]`), la cual habilita a los Freelancers a enviar ofertas (indicando presupuesto, tiempo y propuesta escrita). Para los Clientes, permite visualizar todas las propuestas recibidas y contratar mediante un botón que activa una transacción atómica de base de datos (`prisma.$transaction`), aceptando la oferta seleccionada, rechazando las pendientes y marcando el proyecto como Contratado (`IN_PROGRESS`).

### Sprint 5: Estados de Proyecto, UI Workana y Diccionario de Datos
* **Logros**: Implementación del ciclo completo de vida del proyecto. Se agregaron transiciones dinámicas de estado: el freelancer puede marcar un proyecto como "Entregado" (`DELIVERED`) y el cliente puede aprobar la entrega y marcarlo como "Finalizado" (`COMPLETED`) o cancelarlo (`CANCELLED`). Se aplicó el pulido visual definitivo alineado con la paleta de color oficial de Workana (verdes `#1DBF73`, fondos oscuros y tarjetas limpias) y se generó el diccionario técnico de datos.
