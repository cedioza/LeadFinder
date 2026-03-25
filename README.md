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
Microservicio en **Node.js** para la lógica de API, persistencia y recolección de datos.

*   **API Servidor**: Servidor **Express** que gestiona peticiones de datos de leads, disparadores de scraping y envíos de plantillas.
*   **Base de Datos**: Base de datos local **SQLite (`better-sqlite3`)** que almacena registros rápidos y persistencia de inmuebles y contactos.
*   **Automatización**: Tareas programadas o cronjobs (`node-cron`) para barrido recurrente.
*   **Servicio Estático**: Servidor Express configurado para servir el bundle de producción del cliente (`/dist`) de forma unificada.

---

## 🚀 Integraciones Principales

| Módulo | Herramienta | Propósito |
| :--- | :--- | :--- |
| **Scrapers** | `Puppeteer` & `Apify-Client` | Extracción de listings de portales como **Idealista, Fotocasa y Wallapop**. |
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
│   ├── db.js                # Control de operaciones SQLite
│   ├── idealista.js         # Lógica de scraping para Idealista
│   ├── fotocasa.js          # Lógica de scraping para Fotocasa
│   └── enrich-wallapop.js  # Lógica de imágenes para Wallapop
├── index.html               # Entrada para Vite
└── package.json             # Manifiesto del cliente
```

---

## 🛠️ Configuración y Despliegue

### Requisitos Previos:
*   [Node.js](https://nodejs.org/) (Versión v18 o superior recomendada)

### 1. Variables de Entorno (`.env`)
Debes configurar un archivo `.env` dentro de la carpeta `/scraper` con las siguientes claves:

```env
PORT=3001
APIFY_API_TOKEN="..."        # Para correr scrapers vía Apify
TELEGRAM_BOT_TOKEN="..."     # Bot de integración de alertas
TELEGRAM_CHAT_ID="..."       # Chat ID receptor
MISTRAL_API_KEY="..."        # API key de Mistral para plantillas IA
YCLOUD_API_KEY="..."         # Manejo de plantillas de WhatsApp Business
```

### 2. Levantar Entorno de Desarrollo

**Terminal 1: Frontend (Client)**
```bash
npm install
npm run dev
```

**Terminal 2: Backend & Scrapers (Server)**
```bash
cd scraper
npm install
node server.js
```

> [!TIP]
> Puedes gatillar de manera manual el scraping de portales (Idealista, Fotocasa, Wallapop) desde los endpoints de `/api/scrape/` del backend Express, o dejar que el sistema cron automatizado (`cron.js`) actualice la base de datos `database.sqlite` periódicamente.
