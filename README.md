# SUVA Network — Extensión Dashboard

## Estructura del proyecto

```
suva-extension/
│
├── app.py                      # Flask: rutas y lógica de negocio
│
├── templates/
│   ├── index.html              # Página principal (analizador simple)
│   └── dashboard.html          # Dashboard de red (NUEVA EXTENSIÓN)
│
└── static/
    ├── styles.css              # Design System compartido (variables, nav, footer)
    ├── home.css                # Estilos específicos del home
    ├── dashboard.css           # Estilos específicos del dashboard
    ├── theme.js                # Módulo JS compartido: tema claro/oscuro + logo
    ├── dashboard.js            # Lógica del dashboard: historial, stats, UI
    ├── Suva-oscuro.png         # Logo modo oscuro
    └── Suva-claro.png          # Logo modo claro
```

## Rutas

| Ruta         | Descripción                        |
|--------------|------------------------------------|
| `/`          | Analizador de red (página original)|
| `/dashboard` | Panel de control con historial     |

## Instalación

```bash
pip install flask
python app.py
```

Abrir en el navegador: http://127.0.0.1:5000

## Funcionalidades del Dashboard

- **Analizador**: formulario con validación, mismo algoritmo que el original
- **Estadísticas**: total de análisis, latencia promedio, % conexiones OK, bloqueados
- **Historial**: últimos 20 análisis persistidos en `localStorage`
- **Indicador visual**: barra de latencia con color por severidad
- **Tema claro/oscuro**: persistido entre páginas y sesiones

## Buenas prácticas aplicadas

- Separación de responsabilidades: CSS por módulo, JS por módulo
- Design System centralizado en `styles.css` (variables CSS)
- Lógica de negocio encapsulada en función pura `analizar_red()`
- Módulo JS con patrón IIFE (sin contaminación del scope global)
- HTML semántico con `aria-label` en botones interactivos
- Responsive: grid colapsa en móvil
