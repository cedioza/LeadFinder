# Real Estate Radar AI 🏠🤖

Un sistema integral e inteligente para la gestión, prospección y automatización de **Leads Inmobiliarios**. Integra flujos de trabajo visuales, extracción automática de datos (scrapers) y redacción asistida por Inteligencia Artificial para el contacto con propietarios.

---

## 🏗️ Arquitectura del Proyecto

El proyecto está construido bajo una arquitectura desacoplada pero integrada:

### 🌟 1. Frontend (Cliente)
Dashboard moderno y visual desarrollado con **React (Vite) + TypeScript**.

*   **Gestión Visual**: Tableros de Pipelines y contacto con **Drag & Drop** utilizando `@dnd-kit`.
*   **Analíticas**: Gráficos interactivos y dinámicos construidos con **Recharts**.
*   **Navegación**: Enrutado de vistas dinámicas con **React Router v7**.
*   **Diseño**: Interfaz moderna, glassmorphism con gran fluidez y responsive.

---

### ⚙️ 2. Backend & Scrapers (`/scraper`)
Microservicio en **Node.js** para la lógica de API, persistencia y recolección automática de datos.

*   **API Servidor**: Servidor **Express** que gestiona peticiones de datos de leads, disparadores de scraping manuales y envíos de plantillas.
*   **Base de Datos**: Se utiliza **PostgreSQL** (vía librería `pg`) para almacenar los registros rápidos, persistencia de inmuebles y contactos. Optimizado de forma asíncrona para evitar colisiones (`ON CONFLICT DO NOTHING`). Perfectamente diseñado para montarlo en contenedores de **Dokploy**.
*   **Automatización**: Tareas programadas (`node-cron`) configuradas para ejecutarse ininterrumpidamente **cada hora exacta** (`0 * * * *`). Realiza un barrido concurrente y secuencial de todos los portales (Wallapop -> Idealista -> Fotocasa) para obtener e indexar únicamente los leads más recientes.
*   **Servicio Estático**: Servidor Express configurado para servir el bundle de producción del cliente (`/dist`) de forma unificada.

---

## 🚀 Integraciones Principales

| Módulo | Herramienta | Propósito |
| :--- | :--- | :--- |
| **Scrapers** | `Puppeteer`, `Apify`, `RapidAPI` | Extracción automatizada de listings de **Idealista, Fotocasa y Wallapop**. |
| **Generación de Contenido** | `Mistral AI` | Redacción de plantillas de WhatsApp/Telegram persuasivas y dinámicas por propiedad. |
| **Envío Telegram** | `Bot Telegram API` | Contacto instantáneo o derivación de leads al equipo directamente vía Telegram. |
| **WhatsApp Business** | `YCloud API` | Creación y administración de estructuras y plantillas de variables de WhatsApp. |

---

## 📁 Estructura del Proyecto

```text
├── App.tsx                  # Enrutador y Layout principal del Cliente
├── components/              # Componentes visuales (Card de Propiedad, Header, Footer)
├── pages/                   # Vistas de la Aplicación
│   ├── AnalyticsPage.tsx    # Métricas y gráficas de captación
│   ├── AutomationPage.tsx   # Panel de control de scrapers y disparadores
│   ├── ContactLeadPage.tsx  # Redactor de mensajes y contacto con IA
│   ├── LeadsPage.tsx        # Grid principal de inmuebles detectados
│   └── PipelinePage.tsx     # Tablero Kanban para arrastrar leads de fases
├── scraper/                 # Directorio del Backend (NodeJS)
│   ├── server.js            # Servidor API Express + Endpoints IA / WhatsApp
│   ├── db.js                # Conexión asíncrona y lógica DDL/DML de PostgreSQL
│   ├── cron.js              # Automatización horaria conectada a los 3 scrapers
│   ├── idealista.js         # Lógica de scraping y filtrado para Idealista
│   ├── fotocasa.js          # Lógica de scraping y mapeo para Fotocasa
│   └── enrich-wallapop.js   # Lógica adicional de enriquecimiento de imágenes
├── index.html               # Entrada principal para Vite
└── package.json             # Manifiesto y scripts del cliente
```

---

## 🛠️ Configuración y Despliegue

### Requisitos Previos:
*   [Node.js](https://nodejs.org/) (Versión v18 o superior recomendada)
*   **PostgreSQL**: Instancia de base de datos relacional corriendo en local o en tu plataforma de despliegue (como **Dokploy**).

### 1. Variables de Entorno (`.env`)
Debes configurar un archivo `.env` dentro de la carpeta `/scraper` con las siguientes claves:

```env
PORT=3001
DATABASE_URL="postgresql://usuario:password@host:puerto/bd" # Cadena de conexión hacia postgres
APIFY_API_TOKEN="..."        # Para correr el minero de Wallapop
TELEGRAM_BOT_TOKEN="..."     # Bot para notificaciones de Telegram
TELEGRAM_CHAT_ID="..."       # Chat interno del equipo receptor
MISTRAL_API_KEY="..."        # API key de Mistral para plantillas inteligentes
YCLOUD_API_KEY="..."         # Manejo de plantillas de WhatsApp
RAPIDAPI_KEY="..."           # API Key para interactuar con propiedades de listados de fotocasa e idealista
```

### 2. Puesta en Marcha (Entorno de Desarrollo / Producción)

**Terminal 1: Frontend (Client)**
Para iniciar la interfaz en `http://localhost:3000/`:
```bash
npm install
npm run dev
```

**Terminal 2: Backend & Scrapers (API + Cronjobs)**
Para levantar las tareas programadas horarias y la API en `http://localhost:3001/`:
```bash
cd scraper
npm install
# Para levantar únicamente el cron automatizado de scrapers:
npm start 
# Para levantar la API que recibe peticiones del Frontend:
node server.js
```

> [!TIP]
> **Modo Manual:** Puedes gatillar de manera manual el scraping de portales en paralelo consumiendo los endpoints de `/api/scrape/` del backend Express. Estas acciones funcionarán sin problemas ni conflictos en la base de datos gracias a los checks asíncronos en PostreSQL (`ON CONFLICT`). Alternativamente, dejar corriendo el archivo `cron.js` asegurará que tu base de datos permanezca fresca 24/7 sin fallos de concurrencia.
