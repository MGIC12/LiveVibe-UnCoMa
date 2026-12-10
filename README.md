# LiveVibe

**LiveVibe** es una plataforma web y ecosistema diseñado para los apasionados de la música en vivo. Su propósito central es agilizar el acceso a los eventos musicales y conectar a los fans a través de una comunidad interactiva y asistencia con Inteligencia Artificial.

---

## Contexto Académico
Este proyecto es desarrollado como **Trabajo Final** para la **Tecnicatura Universitaria en Desarrollo Web** (Año 2026). 
* **Institución:** Universidad Nacional del Comahue - Facultad de Informática
* **Grupo:** AGUA Y ACEITE

---
## Integrantes del Equipo
* Mariano Infante [FAI-3823]
* Verónica López [FAI-5481]
---

## Características Principales

1. **Catálogo y reserva de eventos**
   * Descubrir próximos conciertos con filtros interactivos por género y país (con la cantidad de eventos de cada opción), y buscador general que combina palabras (por ejemplo, "rock argentina").
   * Reserva de hasta 10 entradas por evento y cancelación mientras el evento no haya ocurrido; el artista crea, edita y cancela sus eventos (con imagen). Solo las cuentas de fan pueden reservar.
   * **Pago de la reserva:** reservar descuenta las entradas y deja la reserva *pendiente de pago* durante 15 minutos (con cuenta regresiva en "Mis entradas"). Se confirma al pagar con tarjeta; si no se paga a tiempo se cancela sola y las entradas vuelven al stock. Si se cancela una reserva paga (o el artista cancela el evento), se reembolsa. Los eventos gratuitos se confirman al instante.
   * Detalle del evento con datos reales, mapa, "Cómo llegar" (auto, transporte público o a pie), perfil del artista y acceso a su merch.
   * "Agregar al calendario": descarga un archivo .ics de la reserva, con recordatorio un día antes.

2. **Comunidad musical**
   * Perfiles de fans y de artistas (foto, biografía, canción favorita), seguidores y novedades.
   * Feed con publicaciones (texto e imagen), comentarios y "me gusta"; página de Comunidad en columnas.
   * Notificaciones (nuevo seguidor, novedades de artistas).
   * Pantalla de bienvenida para fans nuevos: eligen sus géneros favoritos y artistas para seguir, y eso alimenta las recomendaciones. Se puede cambiar después desde el perfil.
   * Avisos con toasts y estados de carga en las pantallas principales.

3. **Insignias de asistencia**
   * El fan gana *Aficionado* (1 concierto), *Fanático* (5) u *Obsesionado* (10) según los eventos a los que asistió.
   * El perfil muestra cuántos conciertos le faltan para el próximo nivel.

4. **Merchandising**
   * Cada artista carga, edita y elimina sus artículos (con foto) desde "Mi tienda".
   * Los fans los ven en el perfil del artista, los agregan al carrito y compran (pago con tarjeta en la pasarela simulada; al cancelar una compra paga se reembolsa).
   * Estados de la compra: pago pendiente, en preparación, en camino, recibida o cancelada. El pago pendiente vence a los 7 días y devuelve el stock.

5. **Inteligencia Artificial (Google Gemini)**
   * **Asistente virtual** con herramientas: busca eventos reales, muestra tus reservas y te prepara una reserva que se concreta solo cuando tocás "Confirmar reserva". Recuerda el contexto de la conversación y ofrece consultas rápidas sugeridas.
   * **Recomendador personalizado**: arma tu perfil con los artistas que seguís, los conciertos a los que fuiste, tus compras de merch y tu biografía, y explica por qué te recomienda cada evento. Si la IA no responde, usa un puntaje con las mismas señales.
   * **Soundtrack por evento**: cinco temas afines generados por IA; se guardan en la base para no repetir la llamada.

---

## Stack Tecnológico

El proyecto cumple con los requisitos de la cátedra utilizando frameworks comerciales y tecnologías modernas:

* **Frontend:** React JS + Tailwind CSS
* **Backend:** Node.js
* **Base de Datos:** PostgreSQL
* **Infraestructura:** Docker

---

## Cómo correrlo

1. Crear `backend/.env` a partir de `backend/.env.example` y completar:
   * `GEMINI_API_KEY`: clave de Google AI Studio (sin ella no funcionan las funciones de IA).
   * `JWT_SECRET`: un valor aleatorio.
   * `CLOUDINARY_URL`: para subir imágenes (fotos de perfil, eventos y merch).
   * `FRONTEND_URL`: dirección del frontend permitida por CORS (por defecto `http://localhost:3000`).
2. Levantar todo con Docker:

   ```bash
   docker compose up --build
   ```

   Frontend en <http://localhost:3000> y backend en <http://localhost:5000>. Las tablas se crean solas al iniciar el backend.

## Pasarela de pago (simulada)

El pago de reservas y de merch pasa por `POST /api/pagos`. Es una **simulación para la demo**: no se cobra nada de verdad, pero el flujo es el de una pasarela real.

* **Quién decide es el servidor:** calcula el monto desde la base de datos (el cliente no lo manda), valida la tarjeta (formato, Luhn, vencimiento), registra cada intento en la tabla `pago` y recién entonces confirma la reserva o pasa la compra a "en preparación". Un pedido no puede cobrarse dos veces (se bloquea mientras se cobra y hay un índice único de pagos aprobados).
* **Datos de la tarjeta:** el número completo y el CVV no se guardan ni se escriben en el log; solo la marca y los últimos 4 dígitos.
* **Tarjetas de prueba:** `4242 4242 4242 4242` (aprobada), `4000 0000 0000 0002` (rechazada por el banco), `4000 0000 0000 9995` (fondos insuficientes). Cualquier otra tarjeta válida se aprueba.
* **Reembolsos:** al cancelar una reserva o una compra pagas, o si el artista cancela el evento, el pago pasa a `reembolsado`.
* **Límite de intentos fallidos:** 20 cada 10 minutos por conexión.
* **Variables opcionales (`backend/.env`):** `RESERVA_MINUTOS_PAGO` (por defecto 15). El proveedor está aislado en `backend/utils/pasarela.js`, listo para reemplazarlo por una pasarela real (por ejemplo Mercado Pago) sin cambiar las rutas.

## Seguridad básica

* Límite de intentos de inicio de sesión (10 fallidos cada 15 minutos) y de registros por conexión.
* Los pagos tienen límite de intentos fallidos y el monto nunca lo decide el cliente.
* El chatbot y las funciones de IA tienen límite de consultas por minuto, y los mensajes se acotan a 300 caracteres.
* El servidor no arranca si falta `JWT_SECRET`.
