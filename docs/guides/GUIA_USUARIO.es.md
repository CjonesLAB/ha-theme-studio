# Theme Studio 0.12.2-beta.1 - Guía de usuario

[English](USER_GUIDE.en.md) | [Deutsch](BENUTZERHANDBUCH.de.md) | [Français](GUIDE_UTILISATEUR.fr.md) | **Español**

[Descargar PDF](../downloads/theme-studio-guia-usuario-es.pdf) | [Última versión](https://github.com/CjonesLAB/ha-theme-studio/releases/latest) | [Informar de un problema](https://github.com/CjonesLAB/ha-theme-studio/issues)

Esta guía explica Theme Studio, desde la instalación hasta el diseño visual móvil del panel y la gestión segura de las reglas heredadas. Se aplica a la versión **0.12.2-beta.1**.

> Crea siempre una copia de seguridad completa de Home Assistant antes de instalar, actualizar o realizar cambios importantes en un diseño.

![Theme Studio con perfiles, ajustes y vista previa](../images/v012/theme-studio-overview.png)

## Contenido

1. Requisitos y compatibilidad
2. Instalación
3. Primer inicio e interfaz
4. Galería de la comunidad
5. Perfiles de diseño
6. Colores, tarjetas, navegación y fondo
7. Efectos del panel y de las tarjetas
8. CSS heredado y reglas de posición antiguas
9. Aplicar, deshacer, restaurar y restablecer
10. Importación, exportación y publicación JSON
11. Ajustes por administrador, datos y privacidad
12. Actualización
13. Solución de problemas y método recomendado
14. Programar las persianas

### Novedades de la versión 0.11.0

![Vista general de las tarjetas Theme Studio de energía, persiana, luz y reloj](../images/v011/device-cards-overview-v0110.png)

La versión 0.11.0 añade tres tarjetas de dispositivo opcionales y compactas de Theme Studio. Siguen el diseño activo y ofrecen controles específicos sin ocupar de forma permanente una gran parte del panel.

#### Tarjeta de enchufe y energía

La tarjeta de enchufe reúne el control, la potencia actual, la energía total, un gráfico compacto y un diálogo de análisis separado. Los sensores compatibles adicionales, como tensión y corriente, se detectan automáticamente cuando están disponibles.

![Tarjetas de enchufe compactas con potencia y energía en directo](../images/v011/power-cards-v0110.png)

![Detalles del enchufe con gráfico de potencia y mediciones adicionales](../images/v011/power-card-details-v0110.png)

#### Tarjeta de luz

La tarjeta de luz permite encender, apagar y regular directamente. Su diálogo separa el color del control blanco nativo. Según la luz, controla directamente un canal W dedicado, los canales blancos RGBW/RGBWW o el intervalo de temperatura indicado, sin aproximar el blanco mediante RGB.

![Tarjeta de luz compacta con control de brillo](../images/v011/light-card-v0110.png)

![Detalles de la luz con control directo del canal blanco](../images/v011/light-card-white-channel-details-v0110.png)

![Detalles de la luz con círculo cromático completo](../images/v011/light-card-details-v0110.png)

#### Tarjeta universal de persiana

La tarjeta de persiana admite entidades Cover normales de Home Assistant. Incluye abrir, detener y cerrar, una ventana animada, un nombre opcional, selección de material y superficie, tiempos de recorrido introducidos manualmente, una comprobación pasiva del actuador y un recorrido de aprendizaje protegido. Durante la comprobación pasiva, el usuario acciona únicamente el interruptor de pared; Theme Studio solo observa los estados comunicados y no envía órdenes de movimiento. Tras confirmarla se puede iniciar un recorrido de apertura o cierre. «Final alcanzado y detener» detiene inmediatamente el motor y guarda el tiempo medido. Una parada de emergencia siempre disponible y una parada de seguridad gestionada por Home Assistant después de un máximo de 60 segundos protegen el aprendizaje.

![Tarjeta de persiana compacta con ventana animada](../images/v011/cover-card-v0111.png)

![Editor de la tarjeta de persiana con apariencia, recorrido de aprendizaje y comprobación pasiva del actuador](../images/v011/cover-card-editor-v0111.png)

![Detalles de la persiana con controles claros para abrir, detener y cerrar](../images/v011/cover-card-details-v0111.png)

> En entidades Cover sin información de posición, el porcentaje mostrado es una estimación basada en el tiempo de recorrido introducido manualmente y se marca con `~`. Los finales de carrera físicos y el propio dispositivo siguen siendo la referencia. Después de una orden directa desde la tarjeta, Home Assistant ejecuta el movimiento y envía una orden de parada al terminar el tiempo restante calculado, aunque el panel ya se haya cerrado. Si la parada falla, Home Assistant puede volver a intentarlo. El control temporizado desde la tarjeta solo se habilita si la integración Cover admite la parada y se ha confirmado la prueba pasiva del actuador. Tras reiniciar Home Assistant, Home Assistant intenta detener por precaución cualquier movimiento pendiente que haya guardado.

### Novedades de la versión 0.10.0

La versión 0.10.0 añade 40 texturas de Carbono, Metal, Madera y Abstractas. Se pueden usar como fondo del panel, de forma global en las tarjetas o como diseño individual desde el editor nativo de Home Assistant. Los controles globales de oscurecimiento y opacidad mantienen la legibilidad. El nuevo Reloj de Theme Studio se añade desde el selector normal de tarjetas en formato analógico o digital. Los marcos de efectos quedan dentro de las tarjetas y están limitados a 2 px.

## 1. Requisitos y compatibilidad

Theme Studio es una integración personalizada para Home Assistant. Se requieren permisos de administrador tanto para la instalación como para el uso diario, porque al aplicar un diseño se escribe el archivo de tema generado y se recargan los temas de Home Assistant.

Theme Studio genera un tema real de Home Assistant, por lo que los colores y las variables compatibles pueden actuar en muchas páginas. Sin embargo, los efectos de tarjeta y el CSS experto necesitan la estructura estándar de tarjetas de **Lovelace**.

> **Limitación importante:** los paneles completamente personalizados o los paneles personalizados que generan su propia estructura HTML o sus propios componentes web no son compatibles con los efectos de tarjeta ni el CSS experto. Los colores básicos del tema pueden seguir funcionando, pero los efectos no están garantizados.

Ten en cuenta también:

- Los efectos se desactivan en los ajustes de Home Assistant bajo `/config` y en los cuadros de diálogo.
- La opción del sistema **Reducir movimiento** desactiva automáticamente los efectos animados.
- Las reglas expertas pueden necesitar ajustes después de una actualización de Home Assistant.
- La interfaz se adapta a ordenador, tableta y teléfono.

## 2. Instalación

### 2.1 Recomendado: instalación mediante HACS

[![Abrir Theme Studio en HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=CjonesLAB&repository=ha-theme-studio&category=integration)

[![Añadir Theme Studio a Home Assistant](https://my.home-assistant.io/badges/config_flow_start.svg)](https://my.home-assistant.io/redirect/config_flow_start/?domain=theme_studio)

Theme Studio aparecerá en la barra lateral para los administradores de Home Assistant. El módulo de efectos se registra automáticamente; no hace falta añadir `frontend.extra_module_url`.

### 2.2 Instalación manual

1. Descarga el paquete de la última versión de GitHub.
2. Copia la carpeta `theme_studio` en `/config/custom_components/theme_studio`.
3. Comprueba que los temas estén habilitados en `/config/configuration.yaml`:

```yaml
frontend:
  themes: !include_dir_merge_named themes
```

4. Comprueba la configuración y reinicia Home Assistant.
5. Añade Theme Studio desde **Ajustes -> Dispositivos y servicios**.

Después de instalar o actualizar, recarga completamente el navegador con `Ctrl + F5`. Cierra y vuelve a abrir por completo la aplicación Companion.

## 3. Primer inicio e interfaz

Inicia sesión con una cuenta administradora de Home Assistant y abre Theme Studio desde la barra lateral. Las acciones principales aparecen arriba:

- **Deshacer / Rehacer:** corregir cambios todavía no aplicados.
- **Aplicar diseño:** guardar los valores, generar el tema y activarlo para el administrador actual.
- **Restaurar último diseño:** volver al estado anterior guardado automáticamente.
- **Versión:** mostrar la versión instalada.

La página contiene tres áreas principales:

1. **Galería de la comunidad** con diseños revisados.
2. **Mis perfiles de diseño** para guardar e intercambiar diseños completos.
3. **Ajustes** para colores, tarjetas, navegación, fondo y efectos.

La vista previa reacciona inmediatamente. El tema real de Home Assistant solo cambia al pulsar **Aplicar diseño**. Un aviso muestra los cambios todavía no aplicados o no guardados en el perfil.

![Vista previa móvil con acceso directo a las secciones de ajustes](../images/mobile-preview-navigation-v090.png)

En el teléfono, la vista previa es el punto de partida: pulsa **Colores**, **Tarjetas**, **Navegación**, **Fondo** o **Efectos**. Una vista previa compacta permanece visible arriba mientras desplazas los ajustes. **Volver a la vista previa** regresa al selector de secciones. **Aplicar diseño** guarda y activa el perfil seleccionado y después vuelve a la vista previa y al selector. En el escritorio, la vista previa y los ajustes permanecen uno al lado del otro.

## 4. Galería de la comunidad

La galería carga diseños revisados desde [ha-theme-studio.com](https://ha-theme-studio.com/). Cada vista previa muestra un panel compacto y respeta el modo claro u oscuro del diseño.

1. Pulsa **Actualizar** cuando sea necesario.
2. Navega con las flechas o deslizando.
3. Elige **Importar con un clic**.
4. Selecciona el perfil importado en **Mis perfiles de diseño**.
5. Pulsa **Aplicar diseño**.

Los perfiles se validan antes de guardarse. Las rutas de imágenes locales del creador no se importan porque esos archivos no existen en tu instalación.

## 5. Perfiles de diseño

Un perfil representa exactamente **un diseño claro o uno oscuro**. No se genera automáticamente una variante opuesta dentro del mismo perfil.

### Crear un perfil

1. Introduce un nombre único.
2. Elige **Claro** u **Oscuro**.
3. Pulsa **Crear diseño**.
4. Personalízalo en los ajustes.
5. Pulsa **Aplicar diseño**. El perfil seleccionado se guarda automáticamente antes de activarse.

### Gestionar perfiles

- **Cargar:** copiar los valores del perfil al editor.
- **Actualizar perfil:** guardar los cambios actuales en el perfil seleccionado.
- **Renombrar:** cambiar solo el nombre.
- **Duplicar:** crear una copia independiente.
- **Eliminar:** borrar el perfil; el tema activo permanece hasta aplicar otro diseño.

En pantallas pequeñas solo se muestran las acciones necesarias para la edición actual. **Duplicar**, **Exportar JSON** e **Importar JSON** siguen disponibles en la vista de escritorio.

Se pueden almacenar hasta 64 diseños independientes. El último perfil aplicado se selecciona automáticamente la próxima vez.

## 6. Colores, tarjetas, navegación y fondo

### 6.1 Colores

La sección **Colores** ofrece un color principal, acentos predefinidos y colores de fondo. Comprueba el contraste del texto en la vista previa y en el panel real.

### 6.2 Tarjetas

![Ajustes Standard, Cristal y Tech Frame](../images/fine-settings-cards-tech-frame-v063.png)

Hay tres estilos:

- **Standard:** tarjetas clásicas sin filtro de cristal.
- **Cristal:** transparencia, desenfoque, saturación y reflejos; los valores incompatibles se controlan automáticamente y se usa una presentación más sencilla si una función del navegador no está disponible.
- **Tech Frame:** esquinas asimétricas, contorno cerrado, brillo, borde y sombra configurables.

Según el estilo, puedes cambiar el radio o corte, color de tarjeta, texto, iconos, borde, opacidad, grosor, sombra, desenfoque y brillo.

### 6.3 Navegación

![Navegación con cabecera, barra lateral y elemento activo](../images/fine-settings-navigation-v044.png)

La cabecera y la barra lateral admiten colores propios para fondo, texto, iconos y acento. Prueba el resultado con la barra lateral abierta y cerrada.

### 6.4 Fondo

![Selección del fondo y biblioteca de imágenes](../images/fine-settings-background-library-v090.png)

Elige un color, degradado o imagen. La biblioteca admite hasta 24 archivos JPG, PNG o WebP.

Theme Studio guarda las imágenes subidas en una carpeta protegida, fuera de `www`. Al actualizar, las imágenes identificadas como subidas a Theme Studio se trasladan automáticamente y siguen vinculadas a tus diseños. Los demás archivos no se modifican. Si usaste un enlace antiguo de `/local/` fuera de Theme Studio, sustitúyelo por separado. Solo los administradores gestionan la biblioteca; los usuarios que hayan iniciado sesión siguen viendo las imágenes en sus paneles.

- Solo los administradores pueden añadir, renombrar o eliminar imágenes compartidas.
- Cada administrador puede elegir una imagen disponible para su diseño personal.
- Una imagen usada por el diseño activo o un perfil está protegida contra el borrado.
- **Oscurecer fondo** mejora la legibilidad sobre imágenes claras.

## 7. Efectos del panel y de las tarjetas

![Efectos con búsqueda de entidades y selección múltiple](../images/dashboard-effects-entity-selection-v090.png)

### Efecto de fondo

**Space Command** añade estrellas y acentos luminosos. Funciona en modo claro y oscuro, salvo cuando **Reducir movimiento** está activo.

### Efectos de tarjeta

Los efectos solo se aplican a las entidades seleccionadas:

- **Status Pulse:** pulsación para estados.
- **Energy Flow:** aspecto según el consumo con umbrales de aviso y crítico.
- **Climate Aura:** colores según temperatura o humedad.
- **Alarm Focus:** marca destacada para alarmas, problemas y baterías.

Busca por nombre, ID o clase de dispositivo y selecciona varias entidades. **Desactivar todos los efectos de tarjeta** elimina todas las asignaciones.

Una tarjeta sin estructura Lovelace estándar puede impedir que Theme Studio detecte la entidad. Estos efectos no están disponibles en paneles completamente personalizados.

## 8. CSS heredado y reglas de posición antiguas

La versión 0.9 vuelve por completo al flujo sin código para los diseños nuevos. La sección CSS solo aparece cuando el perfil cargado ya contiene CSS libre o reglas visuales de una versión anterior de Theme Studio. En perfiles sin datos heredados permanece oculta.

> **Principio de compatibilidad:** los datos CSS existentes nunca se cambian ni eliminan automáticamente al cargar o guardar. La versión 0.9 no crea reglas CSS nuevas, copias de reglas ni posiciones de tarjetas.

Las reglas existentes se pueden activar, desactivar, editar o eliminar. El CSS libre existente se puede mantener, desactivar o borrar. Todos estos datos siguen siendo privados para el administrador actual.

### 8.1 Desactivar los ajustes de posición antiguos

Theme Studio detecta las reglas creadas por versiones anteriores que contienen valores X/Y y muestra **Se detectaron reglas de posición antiguas**.

1. Revisa el diseño afectado antes de modificarlo.
2. Selecciona **Desactivar todos los ajustes de posición**.
3. Confirma la pregunta.
4. Aplica el diseño.

Solo se eliminan los desplazamientos horizontales y verticales. El espacio interior, la anchura, la altura mínima, las columnas, la opacidad, el tamaño del texto, las esquinas, el objetivo y la restricción de dispositivo permanecen sin cambios. Las reglas guardadas no se eliminan.

### 8.2 Gestionar el diseño de las tarjetas

Usa el editor nativo de Home Assistant para mover tarjetas, modificar secciones, tamaños o el diseño. De este modo, el panel sigue siendo adaptable y utiliza las reglas de diseño compatibles con Home Assistant en ordenador, tableta y teléfono.

### 8.3 Mantener las reglas y el CSS libre existentes

El editor de reglas solo se abre mediante **Editar** en una regla ya existente. Se mantienen los objetivos y las restricciones de dispositivo anteriores. Se siguen rechazando `@import`, URL remotas/data y construcciones ejecutables antiguas. Si un perfil antiguo causa problemas, desactiva primero la regla afectada o el CSS heredado de ese perfil. Las exportaciones JSON portátiles excluyen estos datos antiguos de forma intencionada.

## 9. Aplicar, deshacer, restaurar y restablecer

- **Deshacer / Rehacer** actúa sobre los cambios actuales.
- **Actualizar perfil** guarda los cambios sin activar el tema.
- **Aplicar diseño** guarda automáticamente el perfil seleccionado, genera el tema y lo activa. En el teléfono, Theme Studio vuelve después a la vista previa y al selector de secciones.
- Antes de cada aplicación, el estado activo se guarda como punto de recuperación.
- **Restaurar último diseño** intercambia el estado activo con ese punto.
- **Restaurar diseño predeterminado de Home Assistant** desactiva Theme Studio para el administrador actual y vuelve a **Auto**. Los perfiles e imágenes se conservan.

Si la vista previa es correcta pero el panel real no cambia, aplica el diseño o recarga completamente el navegador.

## 10. Importación, exportación y publicación JSON

### Exportación

**Exportar JSON** crea un perfil portátil con colores y ajustes de tarjetas, navegación y fondo.

Se excluyen de forma intencionada:

- archivos y rutas de imágenes locales
- efectos y asignaciones de entidades
- CSS experto y reglas visuales

Estos datos son específicos de la instalación o del usuario.

### Importación

1. Elige **Importar JSON**.
2. Selecciona un archivo de hasta 1 MB.
3. Revisa la vista previa validada.
4. Confirma expresamente.
5. Selecciona el perfil creado y aplícalo.

### Publicación

Un perfil exportado puede enviarse con **Enviar diseño** en [ha-theme-studio.com](https://ha-theme-studio.com/). El inicio de sesión usa GitHub y cada diseño se revisa antes de publicarse.

## 11. Ajustes por administrador, datos y privacidad

Desde la versión 0.7.0, cada administrador de Home Assistant tiene ajustes, perfiles, diseño activo, reglas expertas y puntos de recuperación privados. Varios administradores no sobrescriben los diseños guardados de los demás. La biblioteca de imágenes sigue compartida y administrada por los administradores.

Los datos permanecen localmente, entre otros lugares en:

```text
/config/themes/theme_studio.yaml
/config/www/theme_studio/
/config/.storage/theme_studio.settings
/config/.storage/theme_studio.profiles
/config/.storage/theme_studio.backgrounds
```

Solo la galería opcional se conecta por HTTPS a `ha-theme-studio.com`. No se transmiten credenciales, estados de entidades ni imágenes locales. El diagnóstico de Home Assistant contiene únicamente estados técnicos y recuentos anónimos.

## 12. Actualización

### HACS

1. Instala la actualización en HACS.
2. Reinicia Home Assistant.
3. Usa `Ctrl + F5` o reinicia la aplicación Companion.

### Manual

Sustituye toda la carpeta `/config/custom_components/theme_studio` por la carpeta de la nueva versión. No mezcles archivos de versiones distintas. Reinicia Home Assistant y la interfaz.

Las actualizaciones normales no sustituyen perfiles ni ajustes personales. Aun así, se recomienda una copia de seguridad.

## 13. Solución de problemas y método recomendado

| Problema | Solución |
| --- | --- |
| Theme Studio no aparece en la barra lateral | Añade la integración en **Ajustes -> Dispositivos y servicios** y reinicia. |
| Los cambios solo aparecen en la vista previa | Pulsa **Aplicar diseño**. |
| Sigue apareciendo la interfaz antigua | Recarga con `Ctrl + F5` o reinicia la aplicación. |
| Faltan los efectos | Usa Lovelace, selecciona entidades compatibles y revisa **Reducir movimiento**. |
| Faltan efectos en un panel propio | Los paneles completamente personalizados no son compatibles con los efectos de tarjeta. |
| Falta la sección de CSS heredado | La versión 0.9 solo la muestra en perfiles que ya contienen datos CSS antiguos. |
| Una tarjeta salta o deja de funcionar | Desactiva la regla heredada afectada o elimina solo sus valores de posición. |
| No se puede eliminar una imagen | Todavía la usa el diseño activo o un perfil. |
| La importación no contiene efectos/CSS | Es normal: los perfiles JSON solo contienen valores portátiles. |

Método recomendado:

1. Crea una copia de seguridad.
2. Crea un perfil claro u oscuro.
3. Configura colores y navegación.
4. Elige estilo de tarjeta y fondo.
5. Aplica el diseño; el perfil seleccionado se guarda automáticamente.
6. Asigna efectos a pocas entidades adecuadas.
7. Gestiona el orden y el diseño de las tarjetas solo en el editor de Home Assistant.
8. Abre el CSS heredado únicamente para mantener reglas ya existentes.

Para solicitar ayuda, incluye las versiones de Home Assistant y Theme Studio, la plataforma, el tipo de panel y los registros relevantes en el [seguimiento de problemas de GitHub](https://github.com/CjonesLAB/ha-theme-studio/issues).

## 14. Programar las persianas

Entra en Home Assistant con una cuenta de administrador y abre **Theme Studio → Planificador de persianas**. En la tarjeta de una persiana de Theme Studio, **Detalles → Horario → Planificador de persianas** te lleva directamente a su programación. Home Assistant guarda y ejecuta las reglas aunque cierres el panel. Para programarlas no hace falta crear ayudantes, blueprints ni automatizaciones adicionales.

**¿Hace falta la tarjeta de persiana de Theme Studio?** No. Si la persiana permite fijar una posición, puedes programarla directamente. Para un relé sin retorno de posición, abre **Planificador de persianas → Persianas → Calibrar**. Con el pulsador de pared, sube, para, baja y vuelve a parar. Después mide los recorridos completos o introduce los tiempos ya medidos, elige el extremo en el que está la persiana y confirma. Los datos se guardan para la entidad y los aprovechará cualquier tarjeta que añadas después. El asistente no envía órdenes de movimiento y la supervisión de seguridad que ya estuviera activa se mantiene.

![Plan semanal de subidas y bajadas](../images/v012/planner-week.png)

### El relé aparece en Home Assistant, pero no en el planificador

Ve a **Ajustes → Dispositivos y servicios → Entidades**, busca el receptor (por ejemplo, «Easywave neo Motor 1 neu») y fíjate en el **ID de entidad**. Lo que importa es el prefijo del ID, no el nombre ni el icono que aparecen en pantalla.

- **El ID empieza por `cover.`:** Home Assistant ya reconoce el motor como persiana o un elemento similar. Abre los ajustes **de la entidad** con el icono del engranaje. En **Mostrar como**, elige el tipo que corresponda, por ejemplo, persiana de lamas (`blind`) o persiana enrollable (`shutter`). Guarda el cambio y comprueba que el área sea la correcta. Las reglas por habitación incluyen las clases `blind`, `shutter`, `shade` y `curtain`. Una persiana sin clase puede seleccionarse por separado o añadirse a un grupo del planificador, pero no se añade sola a una regla por habitación. Si la entidad no tiene un área propia, se usa la del dispositivo. [Home Assistant: cambiar la clase de una entidad de persiana](https://www.home-assistant.io/integrations/cover/#changing-the-device-class-of-a-cover)
- **El ID empieza por `switch.` o `button.`:** Cambiar el nombre, el icono o `device_class` no convierte el relé en una entidad `cover.`. Busca primero un **modo persiana** o **Cover** en los ajustes del propio módulo o en las opciones de su integración. Sigue las instrucciones del fabricante y vuelve a consultar las entidades. Por ejemplo, en un Shelly 2PM Gen3 compatible, la interfaz web del dispositivo ofrece **Settings → Device profile → Cover**. [Home Assistant: entidades de persiana de Shelly](https://www.home-assistant.io/integrations/shelly/#cover-entities)
- **No dispone de modo persiana:** Si el motor ya tiene órdenes fiables y separadas para subir, bajar y parar, puedes crear una entidad a partir de una plantilla en **Ajustes → Dispositivos y servicios → Ayudantes → Crear ayudante → Plantilla (Template)**. Elige el tipo de entidad de persiana, asigna las órdenes existentes a las tres acciones y selecciona su clase. Después usa la nueva entidad `cover.` en Theme Studio. Configura el retorno de posición solo si el motor o un sensor lo proporciona de verdad. Un único pulso que hace cosas distintas según el estado del motor no sustituye a las tres órdenes. No programes la persiana hasta haberlas comprobado. [Home Assistant: crear un ayudante de plantilla](https://www.home-assistant.io/integrations/template/#creating-a-template-helper-from-the-user-interface) · [Opciones de la plantilla de persiana](https://www.home-assistant.io/integrations/template/#cover)

<!-- Captura pendiente: ajustes de la entidad en Home Assistant, con el ID y el selector Mostrar como. -->

Si una entidad `cover.` no tiene ID único y no aparece **Mostrar como**, puedes asignar la clase en YAML. Añade el ID real bajo las claves `homeassistant:` y `customize:` que ya tengas en `configuration.yaml`, sin duplicarlas. Si usas `customize: !include customize.yaml`, coloca en ese archivo solo la entrada a partir de `cover.…`. Valida los cambios y recarga la configuración principal de Home Assistant. Esto cambia la clase, no las funciones del relé. [Home Assistant: personalizar entidades en YAML](https://www.home-assistant.io/integrations/homeassistant/#editing-entity-settings-in-yaml)

```yaml
homeassistant:
  customize:
    cover.easywave_neo_motor_1_neu:
      device_class: blind
```

Para comprobarlo, busca la entidad en **Herramientas de desarrollador → Estados** y revisa si figura `device_class: blind` o la clase que elegiste. No cambies el estado a mano en esa pantalla: no se guarda como configuración ni cambia el tipo de dispositivo. Después pulsa **Recargar** en el planificador.

### Calibrar una persiana sin añadir una tarjeta

![Persiana calibrada con sus tiempos de recorrido y el modelo](../images/v012/planner-covers.png)

1. Abre **Theme Studio → Planificador de persianas → Persianas**. Pulsa **Calibrar**, o **Volver a calibrar** si ya hay tiempos guardados. Si la persiana admite el control de posición, no hace falta calibrarla aquí.
2. Deja la persiana a media altura. Pulsa **Iniciar comprobación pasiva** y usa el pulsador de pared: **subir → parar → bajar → parar**. Espera a que se reconozca cada paso. Si no se detecta la parada, no sigas.
3. Con la persiana completamente bajada, pulsa **Cronometrar la subida**. Inicia la subida con el pulsador y no aceptes la medición hasta que la persiana llegue al final. Ahora, desde arriba, repite el proceso con **Cronometrar la bajada**. Si ya has medido los recorridos, puedes introducir los tiempos en segundos.
4. Una vez parada, indica en **Posición de referencia** si la persiana está realmente subida o bajada del todo. Marca la casilla de confirmación y pulsa **Guardar**. En la lista aparecerá **Calibrada**. Quédate cerca la primera vez que se ejecute una regla.

### Antes de programar el primer movimiento

- **Motor con control de posición propio:** Prueba en persona la subida, la bajada y la parada. No programes aperturas parciales, como el 50 %, hasta comprobar que la persiana puede llegar a esa posición desde Home Assistant.
- **Motor sin retorno de posición:** Registra los tiempos de los dos recorridos en **Persianas → Calibrar**, o bien desde el editor de la tarjeta Theme Studio. Durante la **Comprobación pasiva del actuador**, Theme Studio solo observa los estados. Con el pulsador de pared, sube, para, baja y vuelve a parar; confirma después el resultado. Para medir el recorrido, parte del extremo contrario y pulsa **Final alcanzado y detener** al llegar al otro. Antes de programar un movimiento por tiempo, lleva de verdad la persiana hasta un extremo conocido y elige **Marcar como cerrada** o **Marcar como abierta** en los detalles de la tarjeta. Así registras la posición real en ese momento sin mover la persiana. Si faltan los tiempos guardados o la posición de referencia, el planificador no inicia el movimiento. El porcentaje mostrado es una estimación. La parada de seguridad limita el aprendizaje a 60 segundos.
- Quédate cerca en la primera prueba programada. Si la parada, el sentido de giro o los finales de carrera no son fiables, deja la regla desactivada. El planificador no sustituye a los finales de carrera ni a los sistemas de protección contra atrapamientos.

### Crear y gestionar una regla

1. Pulsa **Nueva regla**, ponle un nombre y elige una persiana, una habitación o un grupo. Las habitaciones y sus fotos se importan de Home Assistant. Puedes crear tus propios grupos en **Grupos**. Al abrir una habitación, **Editar** lleva a sus reglas en el planificador; el **Color del planificador** sirve para reconocerla de un vistazo.
2. En **Momento → Repetición**, elige **Semanal** y marca los días de la semana, o bien **Una sola vez** y selecciona la fecha. Las dos opciones permiten usar una hora fija, el **Amanecer** o el **Atardecer** con un desfase en minutos. `−20` significa 20 minutos antes; `+20`, 20 minutos después. En una regla solar de una sola vez, la fecha corresponde al día del amanecer o del anochecer, antes de aplicar el desfase. El movimiento puede quedar para el día anterior o el siguiente. El cálculo usa la ubicación y la zona horaria de Home Assistant.
3. Elige **Abierta**, **Cerrada** o **Apertura parcial** (1–99 %). **Guardar y activar** pone en marcha la regla sin otro paso. Al editarla, se conserva su estado de activación. Una regla de una sola vez permanece en la lista cuando ya se ha ejecutado, pero no vuelve a repetirse.

El plan semanal muestra esta semana y la siguiente. En el móvil, elige el día arriba y cambia entre **Plan**, **Reglas**, **Grupos** y **Habitaciones** abajo. Selecciona un movimiento para consultar la hora, el destino y la apertura prevista. En una regla semanal, **Eliminar solo este movimiento** quita ese movimiento del plan y **Eliminar toda la regla** borra la serie. Para editar, desactivar o borrar una regla completa, abre **Reglas**.

![Reglas puntuales y semanales](../images/v012/planner-rules.png)

![Vista de habitaciones con las fotos privadas pixeladas](../images/v012/planner-rooms-redacted.png)

### ¿Estás en la terraza? Omite el próximo cierre

En el plan semanal, abre **Excepción puntual** y selecciona la persiana, o entra en **Detalles → Horario** en su tarjeta. Comprueba el día y la hora, pulsa **Omitir el próximo cierre** y espera la confirmación. Solo se omite el cierre de esa persiana en ese momento, aunque pertenezca a una regla de habitación o de grupo. Puedes elegir **Deshacer omisión** antes de la hora programada. No es un bloqueo permanente: el pulsador de pared, otras automatizaciones y los cierres posteriores siguen funcionando.

### Si la persiana no se mueve a la hora prevista

- Revisa la fecha, la hora, el día de la semana, si la regla está activada y si hay una excepción. Si Home Assistant estuvo apagado, no recupera los movimientos que quedaron pendientes.
- Si dos reglas piden posiciones distintas para la misma persiana en el mismo minuto, el planificador avisa cuando detecta el conflicto al guardar. Si el conflicto sigue existiendo al llegar la hora, la persiana no se mueve en ese turno. Las órdenes con el mismo destino se agrupan. Deja un margen suficiente entre dos movimientos de la misma persiana: la comprobación no calcula todos los solapes de los tiempos de recorrido.
- El planificador no inicia un movimiento si la persiana no está disponible, ya se está moviendo o falta la referencia necesaria para calcular el recorrido. Si solo falta en una regla de habitación, comprueba primero la clase y el área de la entidad.
