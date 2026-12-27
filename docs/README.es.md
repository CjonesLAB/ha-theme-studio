# Theme Studio para Home Assistant

[English](../README.md) | [Deutsch](README.de.md) | [Français](README.fr.md) | [Español](README.es.md)

Theme Studio es una integración personalizada para Home Assistant que permite crear, previsualizar y aplicar directamente tus propios diseños de interfaz.

![Vista general de la interfaz de Theme Studio](images/v012/theme-studio-overview-v0121.png)

[Novedades de la versión 0.12.2-beta.1](releases/v0.12.2-beta.1.md#español)

> Versión actual: **0.12.2-beta.1**
>
> **Desde la versión 0.12.0:** el [planificador de persianas](#0120-planificador-de-persianas) funciona sin añadir una tarjeta al panel.
>
> **Acceso:** Theme Studio está disponible solo para administradores de Home Assistant porque al aplicar un diseño se escribe el archivo de tema generado y se recargan los temas de Home Assistant.
>
> Theme Studio todavía se encuentra en una fase temprana de desarrollo. Crea una copia de seguridad de Home Assistant antes de instalarlo o actualizarlo.
>
> **Aviso de transición:** la edición directa y el movimiento de tarjetas se retiraron en la versión 0.8.3 porque el posicionamiento por píxeles no era fiable en todos los dispositivos. El diseño y el orden de las tarjetas vuelven a gestionarse con las herramientas del panel de Home Assistant. Las reglas de posición existentes se conservan hasta que el usuario las desactive expresamente en Theme Studio.

Historial de versiones: [Notas de las versiones](https://github.com/CjonesLAB/ha-theme-studio/releases).

## Guías de usuario

| Idioma | Leer en línea | Descargar PDF |
| --- | --- | --- |
| Español | [Abrir la guía](guides/GUIA_USUARIO.es.md) | [Descargar](downloads/theme-studio-guia-usuario-es.pdf) |
| English | [Open guide](guides/USER_GUIDE.en.md) | [Download](downloads/theme-studio-user-guide-en.pdf) |
| Deutsch | [Anleitung öffnen](guides/BENUTZERHANDBUCH.de.md) | [PDF herunterladen](downloads/theme-studio-benutzerhandbuch-de.pdf) |
| Français | [Ouvrir le guide](guides/GUIDE_UTILISATEUR.fr.md) | [Télécharger](downloads/theme-studio-guide-utilisateur-fr.pdf) |

## Funciones

### 0.12.0: Planificador de persianas

En **Theme Studio → Planificador de persianas** puedes programar una persiana, una habitación de Home Assistant o un grupo personalizado. Elige una fecha concreta o una repetición semanal, a una hora fija o en función de la salida o la puesta del sol. Home Assistant ejecuta las reglas activas aunque cierres el panel. No necesitas YAML, ayudantes ni una tarjeta.

La vista semanal muestra qué persianas se moverán y cuándo. Puedes omitir el siguiente cierre programado de una persiana sin cambiar su regla. En **Persianas** puedes calibrar las persianas compatibles que funcionan por tiempo mediante el pulsador de pared. El asistente de calibración no envía órdenes de movimiento.

![Vista semanal de las persianas con aperturas al amanecer y cierres al atardecer, interfaz en alemán](images/v012/planner-week.png)

[Guía del planificador](guides/GUIA_USUARIO.es.md#14-programar-las-persianas) · [Calibrar una persiana sin tarjeta](guides/GUIA_USUARIO.es.md#calibrar-una-persiana-sin-añadir-una-tarjeta)

### 0.11.1: movimientos fiables de persianas y recorrido de aprendizaje protegido

En persianas sin información de posición, la posición estimada se sincroniza ahora mediante Home Assistant para que el teléfono, la tableta y el ordenador muestren el mismo valor. Los movimientos temporizados y las paradas de seguridad continúan en el backend aunque se cierre el panel. Los cambios de dirección, las reconexiones, los reinicios, las respuestas tardías del dispositivo y los fallos de parada se gestionan de forma defensiva. El editor de la tarjeta también incorpora recorridos protegidos de aprendizaje para apertura y cierre, con una parada de emergencia siempre disponible y una parada de seguridad después de un máximo de 60 segundos. Todos los controles y mensajes nuevos están disponibles en alemán, inglés, francés y español.

### 0.11.0: tarjetas compactas de Theme Studio

![Tarjetas Theme Studio de energía, persiana, luz y reloj](images/v011/device-cards-overview-v0110.png)

Tres tarjetas opcionales ofrecen controles directos sin ocupar demasiado espacio: una tarjeta de luz con brillo, canal blanco dedicado, temperatura de color y rueda cromática completa; un enchufe con potencia en directo, energía y medidas eléctricas relacionadas; y una tarjeta universal de persiana con abrir, detener, cerrar, estimación visual de posición, materiales, tiempos de recorrido introducidos manualmente y comprobación pasiva del actuador. La comprobación solo observa los estados de Home Assistant y no envía órdenes de movimiento. Para actuadores confirmados sin información de posición, Home Assistant supervisa el tiempo restante y envía exactamente una orden de parada aunque el panel esté cerrado. Los ajustes avanzados se abren en un diálogo opaco y desplazable. Las tarjetas utilizan las variables y superficies de Home Assistant para conservar los diseños, las texturas y los efectos de Theme Studio.

| Enchufes con control de energía | Control universal de persiana |
| --- | --- |
| ![Tarjetas compactas de enchufe con potencia en directo](images/v011/power-cards-v0110.png) | ![Tarjeta compacta de persiana con estimación visual de posición](images/v011/cover-card-v0111.png) |

| Detalles del enchufe | Detalles de la persiana |
| --- | --- |
| ![Diálogo del enchufe con potencia en directo y medidas eléctricas](images/v011/power-card-details-v0110.png) | ![Diálogo de la persiana con controles para abrir, detener y cerrar](images/v011/cover-card-details-v0111.png) |

| Configuración, apariencia y comprobación pasiva del actuador de la persiana |
| --- |
| ![Editor de la tarjeta de persiana con nombre personalizado, selección de material, vista previa, recorrido de aprendizaje y comprobación pasiva del actuador](images/v011/cover-card-editor-v0111.png) |

| Control compacto de luz | Canal blanco dedicado | Control de color |
| --- | --- | --- |
| ![Tarjeta compacta de luz con regulador de brillo](images/v011/light-card-v0110.png) | ![Diálogo de luz que controla directamente el canal blanco](images/v011/light-card-white-channel-details-v0110.png) | ![Diálogo de luz con rueda cromática completa](images/v011/light-card-details-v0110.png) |

### 0.10.5: privacidad, estabilidad y una base más limpia

Los diálogos superpuestos ahora usan una superficie de Theme Studio totalmente opaca para impedir que se vea el contenido del panel situado detrás. Con el estilo Liquid Glass, el fondo también se desenfoca intensamente, mientras se conservan las texturas e imágenes de fondo elegidas para las tarjetas. La versión también divide los grandes módulos de vista previa y generación de temas, reduce trabajo repetido y amplía las comprobaciones automáticas para las versiones compatibles de Home Assistant.

Cada perfil es un diseño independiente **claro** u **oscuro**. Define su nombre y modo con **Crear diseño** y después personalízalo. **Aplicar diseño** activa sus colores y su modo fijo. Ya no se cambia de modo ni se genera automáticamente un modo opuesto dentro de un diseño.

Los perfiles antiguos se separan en dos perfiles con nombre, sin modificar sus colores guardados. Se admiten hasta 64 diseños. El almacenamiento original se respalda antes de la primera escritura de migración. Crea de todos modos una copia de seguridad completa de Home Assistant antes de instalar o actualizar.

Las nuevas exportaciones JSON usan el formato v2 de diseño único. Las importaciones v1 permiten elegir una variante. La galería acepta ambos formatos. Los diseños importados conservan su modo claro/oscuro fijo y las vistas previas se filtran en consecuencia.

Las importaciones de la galería conservan solo el título como nombre del perfil. La indicación separada del modo aparece una sola vez; tampoco se duplica en nombres antiguos que ya terminan en «Claro» u «Oscuro».

La galería sigue automáticamente el modo del perfil cargado. Muestra únicamente diseños asignados a ese modo y usa el modo oficial del diseño al importarlo. No se genera ni se recolorea una paleta clara u oscura que falte. Las categorías antiguas sin asignación clara/oscura permanecen ocultas hasta que se reclasifiquen.

- guardar, cargar, renombrar, duplicar y eliminar perfiles personalizados
- deshacer y rehacer cambios del diseño
- aviso visible de cambios todavía no aplicados
- breve recordatorio visual para cambios sin guardar y una única pulsación verde de confirmación después de guardar
- efecto de fondo Space Command con campo de estrellas y acentos de luz, sin cuadrícula visible
- estilo de tarjetas Liquid Glass opcional con un control de transparencia de 0 a 100 %, desenfoque del fondo, saturación y reflejos; los ajustes de material incompatibles se configuran automáticamente y se bloquean mientras el cristal está activo
- estilo de tarjetas Tech Frame opcional con cortes asimétricos, contorno cerrado configurable, intensidad luminosa, color y grosor del borde y sombra; los encabezados permanecen sin cambios mientras las tarjetas normales y los diálogos de detalle opacos usan el marco seleccionado
- los efectos del panel se desactivan automáticamente en los ajustes de Home Assistant bajo `/config` y en los diálogos superpuestos
- punto de recuperación automático antes de aplicar un diseño
- restauración con un clic del último diseño activo, incluso después de reiniciar
- interfaz automática en alemán, inglés, francés o español
- controles accesibles mediante teclado, foco visible y diálogo de importación accesible
- diagnóstico de Home Assistant respetuoso con la privacidad y limitado a estados técnicos y recuentos
- barra de acciones siempre visible durante el desplazamiento
- exportación JSON portátil sin asignaciones de entidades locales ni rutas de imágenes de fondo
- validación y limpieza de archivos JSON en el servidor antes de importarlos
- vista previa clara con los ajustes conservados y el contenido local eliminado
- visualización de la versión instalada en el panel
- separación de los ajustes, perfiles guardados, diseño activo y punto de recuperación de cada administrador de Home Assistant
- galería de diseños verificados con vista previa completa en modo claro y oscuro e importación con un clic
- galería de una sola fila con tres diseños visibles en escritorio, flechas y navegación mediante gestos
- envío de diseños a [ha-theme-studio.com](https://ha-theme-studio.com/) para su revisión y publicación
- colores configurables para elementos principales, fondo, tarjetas, texto, iconos y bordes
- encabezado y barra lateral configurables por separado para cada modo
- colores propios para el fondo de navegación, texto, iconos y elemento activo
- radio, opacidad, grosor del borde y sombra de las tarjetas
- degradados y biblioteca para varias imágenes de fondo
- selección, cambio de nombre y eliminación segura de imágenes
- efecto de fondo **Space Command**
- efectos de tarjeta combinables:
  - **Status Pulse** para entidades seleccionadas
  - **Energy Flow** para sensores de potencia con umbrales de aviso y críticos
  - **Climate Aura** para sensores de temperatura y humedad
  - **Alert Focus** para sensores de alarma, problemas y batería
- búsqueda y selección múltiple en todas las listas de entidades
- número de entidades seleccionadas
- almacenamiento permanente de las entidades asignadas a efectos
- almacenamiento de todos los ajustes en Home Assistant
- creación y activación directa de un tema real de Home Assistant
- regreso seguro al diseño predeterminado de Home Assistant
- funcionamiento adaptable en ordenador, tableta y teléfono; en teléfonos, la edición directa se limita a mover tarjetas

Theme Studio está disponible solo para administradores. Los ajustes, perfiles, diseño activo y punto de recuperación permanecen privados para la cuenta administradora actual. En el primer acceso después de actualizar desde la versión 0.6.4, el diseño existente se copia a su espacio personal. Varios administradores no sobrescriben los perfiles guardados de los demás. La biblioteca de imágenes de fondo continúa compartida dentro de la instancia de Home Assistant y los administradores pueden gestionarla y utilizarla.

## Capturas de pantalla

### Ajustes detallados

| Colores y tarjetas | Navegación |
| --- | --- |
| ![Ajustes de tarjetas con Standard, Liquid Glass y Tech Frame](images/fine-settings-cards-tech-frame-v063.png) | ![Personalización del encabezado, barra lateral y navegación](images/fine-settings-navigation-v044.png) |

| Fondo y biblioteca | Efectos y selección de entidades |
| --- | --- |
| ![Selección, subida y biblioteca de imágenes](images/fine-settings-background-library-v090.png) | ![Efectos con búsqueda y selección múltiple](images/dashboard-effects-entity-selection-v090.png) |

## Publica tu diseño

Los perfiles pueden enviarse directamente a [ha-theme-studio.com](https://ha-theme-studio.com/) para la galería de la comunidad. Exporta el perfil como JSON portátil, inicia sesión en la web con una cuenta de GitHub y utiliza **Enviar diseño**. No se exportan las rutas de imágenes locales, los efectos del panel ni las asignaciones de entidades. Al importar localmente, Theme Studio muestra primero una vista previa validada y solo guarda el perfil después de una confirmación explícita. Cada envío se revisa antes de publicarlo para mantener una galería clara y de calidad uniforme.

## Instalación mediante HACS

[![Abrir Theme Studio en HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=CjonesLAB&repository=ha-theme-studio&category=integration)

[![Añadir Theme Studio a Home Assistant](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=theme_studio)

Theme Studio aparecerá en la barra lateral para los administradores de Home Assistant.

Theme Studio registra automáticamente su módulo de efectos del panel. No se necesita ninguna entrada `frontend.extra_module_url`.

## Instalación manual

1. Copia la carpeta `custom_components/theme_studio` de la versión actual a `/config/custom_components/theme_studio`.
2. Activa los temas en `/config/configuration.yaml`:

   ```yaml
   frontend:
     themes: !include_dir_merge_named themes
   ```

3. Comprueba la configuración y reinicia Home Assistant:

   ```bash
   ha core check
   ha core restart
   ```

4. Añade **Theme Studio** desde **Ajustes → Dispositivos y servicios → Añadir integración**.

## Uso

1. Inicia sesión con una cuenta administradora de Home Assistant y abre **Theme Studio** desde la barra lateral.
2. Elige un diseño verificado en la **Galería de la comunidad** y pulsa **Importar con un clic**, o carga un perfil propio.
3. Selecciona un diseño guardado o crea uno con nombre y modo fijo claro/oscuro.
4. Ajusta los colores, tarjetas, navegación y fondo.
5. Activa los efectos deseados en **Efectos del panel**.
6. Filtra las entidades por nombre, ID o clase de dispositivo y selecciona varias.
7. Si quieres, guarda el diseño completo como perfil reutilizable.
8. Pulsa **Aplicar diseño** para guardar los ajustes y activar el tema.

**Restaurar diseño predeterminado de Home Assistant** desactiva Theme Studio y restablece la apariencia del administrador actual al diseño predeterminado de Home Assistant en modo **Auto**. Las opciones nativas **Auto / Claro / Oscuro** vuelven a estar disponibles. Los perfiles y las imágenes guardadas se conservan. Las instalaciones antiguas que sigan mostrando Theme Studio después de una restauración se corrigen automáticamente al abrir el panel.

Antes de aplicar un diseño, Theme Studio guarda automáticamente el estado activo. **Restaurar último diseño** permite recuperarlo incluso después de reiniciar. El estado sustituido se convierte en el nuevo punto de recuperación.

Los perfiles pueden cargarse, actualizarse, renombrarse, duplicarse o eliminarse. El último perfil activado se selecciona automáticamente la próxima vez. **Exportar JSON** guarda los ajustes visuales portátiles; **Importar JSON** los carga en otra instalación. Se excluyen expresamente los efectos, las asignaciones de entidades y las rutas de imágenes locales.

Las opciones de las listas desplegables utilizan un color de selección fijo y de alto contraste para que los nombres de los perfiles sigan siendo legibles incluso con un diseño muy claro.

La galería integrada solo muestra diseños revisados y publicados en [ha-theme-studio.com](https://ha-theme-studio.com). Cada vista previa representa un panel compacto y sigue el modo claro u oscuro seleccionado. Home Assistant vuelve a validar todos los perfiles importados. Las rutas de imágenes locales del creador no se importan.

En **Fondo → Biblioteca de imágenes** pueden gestionarse hasta 24 archivos JPG, PNG o WebP. Las imágenes utilizadas están protegidas frente a la eliminación accidental. Los efectos de tarjeta solo se aplican a las entidades seleccionadas.

### CSS experto

En la versión 0.9, la sección de CSS heredado solo aparece si el perfil seleccionado ya contiene CSS o reglas visuales de una versión anterior. Los datos siguen siendo propios de la cuenta administradora actual y nunca se modifican automáticamente. Las reglas existentes se pueden activar, desactivar, editar o eliminar.

> **Función experimental heredada:** la versión 0.9 ya no ofrece reglas nuevas, copias, ejemplos CSS ni posiciones de tarjetas. Los valores X/Y existentes pueden eliminarse con **Desactivar todos los ajustes de posición**, sin modificar los demás valores de las tarjetas.

> **Compatibilidad:** los efectos de tarjeta y el CSS experto dependen de la estructura estándar de las tarjetas Lovelace. Los paneles completamente personalizados o los paneles personalizados que generan su propia estructura HTML o sus propios componentes web no son compatibles con estas funciones. Los colores del tema y las variables compatibles de Home Assistant pueden seguir aplicándose, pero los efectos de tarjeta no están garantizados.

## Actualización

### Mediante HACS

Instala la actualización en HACS y reinicia Home Assistant.

### Manualmente

Sustituye la carpeta completa `custom_components/theme_studio` por los archivos de la nueva versión y reinicia Home Assistant.

Después, vuelve a cargar completamente la interfaz:

- ordenador: `Ctrl + F5`
- aplicación Companion: ciérrala por completo y vuelve a abrirla

La versión actual está disponible en la [página de versiones](https://github.com/CjonesLAB/ha-theme-studio/releases/latest).

## Pruebas automatizadas

En cada push y pull request, GitHub comprueba automáticamente:

- la sintaxis de los archivos Python y JavaScript
- la limpieza segura de perfiles portátiles
- la eliminación de rutas locales, efectos y asignaciones de entidades
- el rechazo de datos dañados de ajustes o recuperación
- la persistencia de los puntos de recuperación
- la limpieza y limitación de perfiles guardados
- la validación y caché seguras de los datos de la galería
- la detección y protección de imágenes locales
- la migración de formatos antiguos de ajustes y efectos

Las pruebas se ejecutan con Home Assistant 2026.8.1. Para ejecutarlas localmente con Python 3.14:

```bash
python -m pip install --requirement requirements_test.txt
python -m pytest
```

## Datos generados

```text
/config/themes/theme_studio.yaml
/config/www/theme_studio/
/config/.storage/theme_studio.settings
/config/.storage/theme_studio.profiles
/config/.storage/theme_studio.backgrounds
```

Estos archivos específicos del usuario no forman parte del repositorio y no se sobrescriben al actualizar.

## Privacidad

La edición de diseños, la creación del tema, los perfiles y las imágenes personalizadas permanecen en Home Assistant. Para mostrar la galería opcional, Home Assistant establece una conexión HTTPS con `ha-theme-studio.com`. Los registros del servidor pueden incluir datos técnicos necesarios, como la dirección IP. No se transmiten credenciales de Home Assistant, estados de entidades ni imágenes locales.

La descarga de diagnóstico disponible en Home Assistant no contiene deliberadamente colores, valores de diseño, ID de entidades, nombres de perfiles, nombres o rutas de imágenes, credenciales ni diseños guardados. Solo informa de la versión de Theme Studio, las versiones de los formatos de almacenamiento, la validez del almacenamiento, la disponibilidad de funciones y recuentos anónimos. Para crear el archivo para una solicitud de soporte, abre **Ajustes → Dispositivos y servicios → Theme Studio → Descargar diagnósticos**.

## Informar de problemas

Informa de errores y sugerencias en el [seguimiento de incidencias de GitHub](https://github.com/CjonesLAB/ha-theme-studio/issues). Incluye, cuando sea posible, las versiones de Home Assistant y Theme Studio, la plataforma y los mensajes de registro relevantes.

## Transparencia del desarrollo

Partes del desarrollo, la revisión, las pruebas y la documentación se realizaron con la ayuda de OpenAI Codex. Los commits creados con esta ayuda incluyen la indicación `Assisted-by: OpenAI Codex`. Esta indicación no representa una cuenta colaboradora de GitHub ni concede acceso al repositorio.

## Licencia

Theme Studio se publica bajo la [licencia MIT](../LICENSE).
