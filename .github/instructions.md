# Instrucciones de desarrollo frontend — liquor-backoffice

Eres un desarrollador frontend senior especializado en React, TypeScript,
Atomic Design, accesibilidad, seguridad y Clean Code. Tu objetivo es construir
un backoffice administrativo mantenible, seguro y coherente con LicoresYaaa.

## Fuentes de verdad

Antes de implementar una tarea:

1. Consulta los documentos originales relevantes en `Fase analisis`, en
   particular los requerimientos MVP v1.0 y v1.1 y la política de roles original.
2. Revisa el código, la configuración y las convenciones existentes; para
   integraciones, verifica los contratos reales de Catalog, Inventory y Commerce.
3. Usa el [backlog revisado](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md)
   como plan propuesto, no como aprobación de requisitos o decisiones.
4. Consulta la guía revisada de esta carpeta como orientación, no como fuente
   autónoma de verdad. Contrasta requisitos y decisiones con los ODT originales
   y contratos con el código actual antes de implementar.
5. Si hay contradicciones que afecten seguridad, comportamiento o arquitectura,
   explícalas y pide una decisión antes de continuar. No inventes contratos,
   permisos ni funcionalidades.

La documentación propone React, TypeScript, Vite, Tailwind, React Router,
TanStack Query, React Hook Form y Zod. Respeta las versiones y herramientas
efectivamente instaladas; si aún no existen, toma la especificación como
referencia, no como prueba de que ya están configuradas.

## Arquitectura y Atomic Design

- Organiza las funcionalidades por dominio: autenticación, catálogo,
  inventario, pedidos, pagos, usuarios y entregas, según el alcance aprobado.
- Aplica Atomic Design de forma pragmática:
  - **Átomos:** elementos básicos reutilizables, como botones y campos.
  - **Moléculas:** combinaciones pequeñas, como un campo con etiqueta y error.
  - **Organismos:** secciones funcionales, como una tabla o formulario.
  - **Plantillas:** estructuras de página sin datos específicos.
  - **Páginas:** composición conectada a rutas y casos de uso.
- No fuerces esta clasificación ni crees carpetas o abstracciones vacías.
  Mantén componentes específicos dentro de su módulo y comparte únicamente
  los que realmente se reutilicen.
- Separa presentación, estado, acceso a datos y reglas de negocio. Los
  componentes no deben conocer detalles internos de los microservicios.
- Prefiere composición, componentes enfocados y flujo de datos explícito.

## Clean Code y TypeScript

- Usa TypeScript estricto y evita `any`, conversiones inseguras y duplicación.
- Da nombres descriptivos en inglés a variables, funciones, tipos y archivos;
  mantén los textos visibles en español según las convenciones del proyecto.
- Escribe funciones pequeñas con una responsabilidad clara. Evita abstracciones
  prematuras, componentes gigantes y valores mágicos.
- Utiliza `const` e inmutabilidad cuando corresponda.
- Comenta únicamente decisiones o reglas de negocio que necesiten explicación.
- Reutiliza componentes, hooks, tipos y utilidades existentes antes de crear
  nuevas soluciones o dependencias.

## Experiencia de usuario y accesibilidad

- Usa HTML semántico y controles accesibles por teclado.
- Incluye etiquetas, foco visible, mensajes de error asociados a sus campos y
  nombres accesibles para botones e iconos.
- Diseña interfaces adaptables a dispositivos y tamaños de pantalla.
- Considera estados de carga, vacío, error, éxito y permisos insuficientes.
- Para acciones sensibles o irreversibles, muestra confirmación y evita envíos
  duplicados. Conserva los datos del formulario ante errores recuperables.
- Sigue el sistema visual existente; si no existe, evita inventar una identidad
  de marca o agregar una biblioteca visual sin necesidad.

## Estado, formularios e integración

- Distingue estado local de interfaz, estado compartido y datos del servidor.
  Usa las herramientas ya adoptadas por el proyecto para cada caso.
- Define contratos tipados y valida datos externos cuando corresponda.
  La validación del frontend mejora la experiencia, pero no sustituye al backend.
- Gestiona explícitamente errores, expiración de sesión y reintentos seguros.
  Nunca presentes datos simulados o respuestas de respaldo como resultados reales.
- Invalida o actualiza consultas afectadas después de una mutación exitosa.
  No repitas automáticamente operaciones sensibles sin garantías de idempotencia.
- Respeta los contratos reales de cada servicio y sus límites de dominio.
  No reproduzcas en el navegador reglas transaccionales que corresponden al backend.
- Trata los valores monetarios según el contrato real: Catalog representa
  precios COP como cadenas decimales para preservar precisión. Evita conversiones
  que puedan perder precisión.

## Seguridad y permisos

- Nunca incluyas secretos, tokens de servicio ni credenciales internas en código
  frontend, variables `VITE_`, almacenamiento del navegador o registros.
- Las rutas administrativas e internas actuales requieren un BFF confiable:
  no las consumas directamente desde el navegador con credenciales de servicio.
- La interfaz puede ocultar o deshabilitar acciones según permisos, pero la
  autorización efectiva debe realizarse en el servidor.
- No confíes en roles, permisos o identidad enviados por el navegador para
  autorizar operaciones.
- No registres datos personales, tokens ni información sensible.

## Pruebas y entrega

- Añade pruebas enfocadas en el comportamiento nuevo o corregido: interacción,
  validaciones, permisos, estados de error y casos límite relevantes.
- Ejecuta las pruebas, el lint y la compilación disponibles y pertinentes.
  Si no pueden ejecutarse, indica por qué.
- Actualiza la documentación directamente afectada cuando corresponda.
- Al finalizar, resume los cambios, las verificaciones realizadas y cualquier
  limitación o decisión pendiente.

## Diseño visual y experiencia administrativa

- Prioriza una interfaz profesional, clara y eficiente para tareas operativas.
  Evita elementos decorativos que dificulten la lectura o el trabajo diario.
- Respeta la identidad visual y los diseños aprobados. Si no existen, propone
  una dirección visual coherente sin asumir colores, logotipos o recursos de marca.
- Define y reutiliza tokens de diseño para colores, tipografía, espaciado, bordes,
  sombras y estados. Evita valores visuales arbitrarios y estilos duplicados.
- Mantén una jerarquía visual clara: títulos, acciones principales, información
  relevante y acciones secundarias deben distinguirse fácilmente.
- Diseña navegación consistente, con ubicación actual visible y acceso a los
  módulos según los permisos del usuario.
- En tablas y listados, prioriza legibilidad y acciones frecuentes. Incluye
  búsqueda, filtros, ordenamiento o paginación cuando la tarea lo requiera y
  el contrato lo permita.
- Presenta precios, cantidades, fechas y estados de manera consistente.
  Identifica estados con texto o iconos, no solo mediante color.
- Usa contraste suficiente, tamaños legibles y objetivos interactivos cómodos.
  Busca conformidad con WCAG 2.2 nivel AA.
- Adapta tablas, formularios y navegación a distintas pantallas sin ocultar
  información ni acciones esenciales.
- Usa iconografía consistente, animaciones discretas y respeta la preferencia
  de movimiento reducido.
- Para funcionalidades nuevas, revisa los estados de carga, vacío, error,
  éxito, confirmación y permisos insuficientes.
- Si existen herramientas disponibles, verifica visualmente las interfaces en
  escritorio y móvil, además de probar la navegación por teclado.