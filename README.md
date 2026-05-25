# 🚲 Sistema Checador Central de Bici Taxis

![Node.js](https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-07405E?style=for-the-badge&logo=sqlite&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2CA5E0?style=for-the-badge&logo=docker&logoColor=white)

Sistema integral de gestión logística diseñado para la regulación operativa y financiera de bases de transporte público ligero (Bicitaxis). Este proyecto digitaliza la labor tradicional del checador, optimizando tiempos, controlando ingresos y regulando la frecuencia de paso de las unidades.

---

## 🚀 Problema y Solución

En la logística de transporte público informal, los checadores gestionan el flujo mediante registros manuales propensos a errores. Este sistema resuelve los puntos críticos:

* **Control de Tiempos ("Quemados"):** Un monitor en tiempo real detecta si una unidad excede los 15 minutos en ruta, evitando "carreritas" y competencia desleal.
* **Flujo Operativo (Workflow):** Automatización del "Rol de Salida" mediante lógica FIFO (First In, First Out).
* **Gestión Financiera:** Registro obligatorio de cuotas al cierre de cada vuelta, con reporte consolidado en el Dashboard.

---

## ✨ Características Técnicas

- **Frontend Dinámico:** Interfaz responsiva con Tailwind CSS y componentes interactivos mediante SweetAlert2.
- **Dashboard en Tiempo Real:** Implementación de *AJAX Polling* (actualización cada 3s) para reflejar cambios en la base de datos sin recargar la página.
- **Backend Robusto:** API RESTful construida con **Node.js** y **Express**.
- **Persistencia de Datos:** Integración con **SQLite** para gestión relacional de unidades, choferes y estados operativos.
- **Contenerización:** Preparado para despliegue mediante **Docker**, garantizando consistencia en cualquier entorno.

---

## 📂 Estructura del Proyecto

```text
bici-checador/
├── server.js              # Servidor principal (API REST y lógica de BD)
├── bicitaxis.db           # Base de datos (SQLite)
├── public/                # Frontend
│   ├── dashboard.html     # Vista de métricas y monitor de tiempos
│   ├── flotilla.html      # Vista de gestión (CRUD) y flujo de salida/llegada
│   └── js/
│       └── app.js         # Lógica frontend (Fetch API, notificaciones, filtros)
└── Dockerfile             # Configuración de contenedor Docker
