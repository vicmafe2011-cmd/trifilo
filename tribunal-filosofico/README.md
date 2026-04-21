# Tribunal Filosófico

Versión lista para desplegar de tu simulador de debates filosóficos.

## Qué cambia respecto a tu HTML original

- La llamada a Anthropic ya no se hace en el navegador.
- La API key se guarda en el servidor.
- Se añade un endpoint `POST /api/debate`.
- Se evita insertar texto sin escapar en pantalla.
- La evaluación deja de ser totalmente aleatoria.

## Estructura

- `public/index.html` → frontend
- `server.js` → backend Express
- `.env.example` → variables necesarias

## Instalación local

```bash
npm install
cp .env.example .env
# edita .env y añade tu clave real
npm start
```

Luego abre:

```bash
http://localhost:3000
```

## Variables de entorno

- `PORT` → puerto del servidor
- `ANTHROPIC_API_KEY` → clave privada de Anthropic
- `ANTHROPIC_MODEL` → modelo a usar

## Formas de publicarlo

### Opción 1: servidor Node propio

Ideal si tu web ya admite apps Node.

```bash
npm install
npm start
```

Después apúntalo a un subdominio tipo:

- `tribunal.tudominio.com`

### Opción 2: Render / Railway

1. Sube esta carpeta a GitHub.
2. Crea un nuevo servicio web en Render o Railway.
3. Configura:
   - Build command: `npm install`
   - Start command: `npm start`
4. Añade las variables de entorno del `.env.example`.

### Opción 3: incrustarlo en tu web principal

Si tu web principal ya tiene otras herramientas, puedes:

- poner esta app en un subdominio, o
- enlazarla desde un botón del menú, o
- incrustarla con `iframe`.

Ejemplo de `iframe`:

```html
<iframe
  src="https://tribunal.tudominio.com"
  style="width:100%;min-height:900px;border:0;border-radius:12px;"
  loading="lazy"
></iframe>
```

## Muy importante

No pongas nunca `ANTHROPIC_API_KEY` dentro de `index.html` ni en JavaScript del navegador.

## Siguiente mejora recomendable

Si quieres una versión todavía mejor, el siguiente paso sería:

- añadir login de profesor,
- guardar sesiones por clase,
- exportar resultados,
- y hacer rúbricas reales por alumno.
