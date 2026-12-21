# Prueba de la skill "Modern Web Guidance" en TickIT (frontend)

**Rama:** `feature/modern-web-guidance` · **Fecha:** 16/12/2026 · **Skill:** [GoogleChrome/modern-web-guidance](https://github.com/GoogleChrome/modern-web-guidance) (versión `2026_12_03-43a3eefc`)

## Qué es
Skill de Google Chrome para agentes de IA (Claude Code, Codex, Gemini CLI, etc.). No es una librería: es un buscador de guías de buenas prácticas web (HTML/CSS/JS, accesibilidad, rendimiento, animaciones) que el agente consulta antes de escribir código. Por defecto apunta a funciones *Baseline Widely available*.

Instalación en Claude Code:
```sh
claude plugin marketplace add GoogleChrome/modern-web-guidance
claude plugin install modern-web-guidance@googlechrome
# o, para cualquier agente:
npx modern-web-guidance@latest install
```

## Cómo se aplicó
1. `legacy-scan src --json`: escaneo automático de patrones antiguos.
2. `search` + `retrieve` por tema (animaciones, fuentes, accesibilidad, tablas) y revisión manual de los componentes.
3. Cambios mínimos siguiendo las guías `motion`, `performance` y `accessibility`.
4. `vite build` OK después de los cambios.

## Resultados
**Escaneo automático:** 0 hallazgos (52 reglas, 38 guías, 28 archivos). El escaneo solo cubre ~20% de las guías, así que el valor real estuvo en la búsqueda manual.

**Cambios aplicados:**

| Archivo | Problema | Cambio (guía) |
|---|---|---|
| `parallax-decoration.component.vue` | Listener `mousemove` global nunca se elimina (fuga al cambiar de página); escribe estilos en cada evento; ignora *reduced motion*; usa `document.querySelector` | `pointermove` pasivo + `requestAnimationFrame`, propiedad `translate`, `AbortController` en `beforeUnmount`, se desactiva con `prefers-reduced-motion`, refs de Vue (*motion*, *performance*) |
| `App.vue` + `index.html` | Google Fonts con `@import` en CSS (cadena de peticiones que bloquea el render) | `<link rel="preconnect">` + `<link rel="stylesheet">` en `index.html` (*performance*) |
| `index.html` | `lang=""` y título "Vite App" | `lang="es"`, título "TickIT" (*accessibility*) |
| `user-card.component.vue` | Avatar editable era un `<div @click>`: no usable con teclado ni lector de pantalla; blobs de preview no se liberan | `<button>` nativo con `aria-label` y foco visible; `URL.revokeObjectURL` (*accessibility*) |

**Segunda ronda (guías `same-document-transitions`, `autofill-sign-up-form`, `optimize-image-priority`):**

| Archivo | Problema | Cambio (guía) |
|---|---|---|
| `router/index.js` + `App.vue` | Al cambiar de página el contenido aparece de golpe y el foco se pierde | View Transitions API entre rutas (fade corto); el header no se anima; foco al `<main>` tras navegar; sin animación con *reduced motion* o si el navegador no la soporta (*same-document-transitions*) |
| `auth-form.component.vue`, `signin`, `signup` | Las etiquetas no estaban conectadas a los campos y no había `autocomplete`: el navegador no autocompletaba ni sugería contraseñas | `id`/`name` en cada campo, `autocomplete` (`username`, `current-password`, `new-password`, `email`), `type="email"`, sin corrector en usuario/correo/código (*autofill-sign-up-form*) |
| `signin`, `signup` | La ilustración grande (LCP) cargaba con prioridad normal | `fetchpriority="high"` (*optimize-image-priority*) |
| `template-table.component.vue`, `report-issue-card.component.vue` | Avatares sin tamaño (saltos de layout), `alt` repetía el nombre; fechas en formato del sistema | `width`/`height`, `loading="lazy"`, `alt=""` decorativo; fechas con el idioma de `vue-i18n` |

**Hallazgos no aplicados (para discutir):**
- Bundle principal de 1,1 MB: PrimeVue se registra completo en `main.js`. Las rutas ya son lazy; convendría registrar componentes por uso.
- Para el entregable de animaciones, la skill recomienda CSS nativo primero: `@starting-style` + `transition-behavior: allow-discrete` para entrada/salida, View Transitions entre rutas y siempre `prefers-reduced-motion`.

## Conclusión
Útil como "revisor" automático: detectó problemas reales de accesibilidad, rendimiento y una fuga de memoria que no saltan a la vista. Limitaciones: el escaneo automático cubre poco y las guías son vanilla (hay que adaptarlas a Vue/PrimeVue); necesita acceso a red (`npx`).
