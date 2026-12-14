# Todo App

Aplicación web de lista de tareas, ligera y rápida, sin dependencias ni pasos de compilación.

## Características

- Agregar tareas con Enter o con el botón `+`
- Marcar como completadas y eliminar tareas
- Editar una tarea con doble clic sobre su texto
- Filtros: Todas, Activas y Completadas
- Limpiar tareas completadas
- Persistencia local con `localStorage` (las tareas sobreviven al recargar)
- Modo claro/oscuro con detección automática del tema del sistema
- Diseño responsive, en español

## Ejecutar localmente

Al ser un sitio 100% estático, basta con abrir `index.html` en el navegador o servir la carpeta:

```bash
npx serve .
# o
python -m http.server 8000
```

## Estructura

```
index.html   # Marcado de la aplicación
styles.css   # Estilos (temas claro y oscuro)
app.js        # Lógica de la lista de tareas
```

## Despliegue

El proyecto está desplegado en Vercel como sitio estático, sin configuración adicional.
