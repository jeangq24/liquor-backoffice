# Parte 2 — Módulos funcionales

Esta parte distingue **requisitos** de la ERF y **capacidad observada** en
los servicios; no afirma que exista la interfaz. Fuentes:
[v1.0](../../Fase%20analisis/Requerimientos%20funcionales%20MVP%20v1.0.odt),
[v1.1](../../Fase%20analisis/Requerimientos%20funcionales%20MVP%20v1.1.odt),
[política original](../../Fase%20analisis/Politica%20de%20roles%20y%20permisos.odt)
y código enlazado desde la [guía de integración](./guia-integracion-microservicios.md).
Las tareas son propuestas en el [backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md).

## 1. Acceso y navegación

**Requisito:** v1.0 FR-BO-001/002: acceso solo a usuarios autenticados y
autorizados; módulos y acciones visibles según permisos; validación en backend.
El conjunto aprobado es `ADMIN`, `MANAGER` y `OPERATOR`; las descripciones y
matriz de la política original siguen siendo una propuesta y deben validarse.
La política separa clientes de administradores.

**Implementación:** aún no hay frontend ni BFF en este repositorio. Antes de
desarrollar inicio de sesión, acordar cómo funcionará la identidad local y su
futura integración con Supabase. Si la sesión vence o el servidor responde
401/403, mostrar el estado adecuado; no deducir autorización desde un rol
guardado por el navegador. Ver [parte 3](./especificacion-tecnica-de-implementacion-parte-3.md).

## 2. Catálogo

**Requisito:** v1.0 FR-CAT-001 a 009: productos, marcas, categorías,
variantes, precios e imágenes. El precio histórico de una compra no debe
cambiar al editar el catálogo.

**Capacidad actual:** Catalog tiene listas y operaciones administrativas para
esos recursos y metadatos de imagen; formatos y filtros están en su
[README](../../liquor-catalog/README.md). La lista plana es paginada y el
árbol de categorías no lo es. Un producto debe cumplir las condiciones del
servicio para publicarse.

**Interfaz:** listar, filtrar únicamente por campos admitidos, abrir detalle,
editar y confirmar acciones sensibles. Usar identificadores reales; mostrar
errores de campos y negocio devueltos por el BFF. Los precios COP viajan como
cadenas de enteros. Catalog exige precio vigente positivo para variantes;
v1.0 FR-CAT-008 prohíbe negativos sin especificar que cero esté prohibido:
resolver esa diferencia antes de interpretar el requisito como idéntico.

**Estado de imágenes:** Catalog mantiene referencias de imágenes (metadatos).
La implementación del almacenamiento físico (carga, eliminación) está aplazada
por decisiones de infraestructura (BO-31). Se completará cuando la
infraestructura esté disponible. Esto no excluye imágenes del MVP (v1.0
FR-CAT-009), sino que retrasa el almacenamiento físico a un aplazamiento
coordinado.

## 3. Inventario

**Requisito:** v1.0 FR-INV-001 a 006 y FR-BO-006 a 008: consultar existencias,
reservas y disponibilidad; registrar entradas, salidas y ajustes; consultar
movimientos. La disponibilidad es física menos reservada.

**Capacidad actual:** Inventory consulta balances por ubicación o variante y
admite entradas, ajustes `IN`/`OUT` e historial. Las escrituras requieren
motivo, actor y clave de idempotencia. La ubicación debe existir; **Inventory
no dispone de una API para crear ubicaciones**. El cliente de Catalog existe,
pero los flujos de stock aún no lo usan para validar variantes.

**Decisión:** Las ubicaciones se crearán manualmente mediante SQL durante la
inicialización. Esta es una tarea de alta gerencia operativa; la opción de
habilitar creación dinámica de ubicaciones en Inventory puede evaluarse en
futuras versiones.

**Interfaz:** mostrar ubicación, variante, físico, reservado y disponible;
presentar formularios con motivo, cantidad y confirmación; recargar después
de éxito confirmado. No editar movimientos históricos. Tratar un resultado
incierto como pendiente de resolución; no crear una nueva clave para el mismo
intento sin verificar el contrato. Acordar si ajuste `OUT` satisface la
salida manual requerida, y cómo identificar baja disponibilidad.

## 4. Pedidos y pagos

**Requisito:** v1.0 FR-BO-003 a 005 y FR-COM-009 a 011; v1.1 FR-ORD-001
a 006, FR-PAY-001 a 006 y FR-BO-001 a 004: lista, detalle, estados, datos
de entrega, pagos e historial operativo. v1.1 FR-PAY-004 requiere registrar
efectivo antes o al entregar.

**Capacidad actual:** Commerce lista pedidos con `status` y `limit`, ordenados
por fecha descendente, pero no ofrece filtro de fecha ni campos de método y
estado de pago en la lista. El requisito v1.0 FR-BO-003 pide filtro por fecha;
como no existe en Commerce, no se implementará en el backoffice. El detalle
incluye ítems con snapshots, pagos y datos de entrega disponibles, pero el
contrato de detalle no expone historial de operaciones. Las acciones válidas
y sus permisos se consultan en la [guía de integración](./guia-integracion-microservicios.md).
No hay endpoint general de listado de pagos en la API documentada. Commerce
permite recogida sin pago aprobado para efectivo (a diferencia de transferencias).

**Interfaz:** mostrar solo información recibida; presentar acciones según
permisos y estado, pero aceptar que el backend puede rechazarlas. Pedir el
motivo cuando el contrato lo exige. No reemplazar el precio histórico con el
precio actual. No afirmar que un pago está aprobado por seleccionar su método.
Registrar efectivo según regla de Commerce (sin requerimiento de aprobación
previa). Ver [parte 4A](./especificacion-tecnica-de-implementacion-parte-4a.md).

**Alineación con Commerce:** El backoffice sigue el comportamiento actual de
Commerce para efectivo en recogida. No es una brecha sino una decisión operativa
reflejada en el microservicio.

**Brechas:** no hay filtro de fecha en Commerce (requisito v1.0, no
implementado; excluido del MVP); falta método y estado de pago en la lista
(requiere ampliación del contrato); acceso privado a comprobantes; y
trazabilidad completa. La decisión del proyecto limita la revisión, aprobación
y rechazo de transferencias a ADMIN y MANAGER, no a OPERATOR; debe mapearse a
permisos técnicos. Esto resuelve para la implementación la diferencia con
v1.1, que atribuye validación al operador.

## 5. Entregas y devoluciones físicas

**Requisito:** v1.1 FR-ORD-005 y FR-BO-002: registrar fallo, motivo y retorno;
verificar físicamente cantidades recibidas y aptas antes de reintegrar stock.
No se requiere una aplicación de domiciliarios ni GPS.

**Capacidad actual:** Commerce expone acciones para entrega, fallo, retorno y
reintento, e Inventory registra devoluciones. El sistema permite modificar
estados de órdenes y pagos; estos cambios disparan los ajustes de inventario
correspondientes. La logística física (asignación de domiciliarios, GPS,
seguimiento, traslado) es 100% externa; el operario ingresa manualmente los
resultados desde el terreno.

**Interfaz:** Formularios para registrar resultados de entrega (exitosa o fallida),
motivos, devoluciones con cantidades verificadas y aptitud. Confirmación y
reintegro de stock. Autorización y trazabilidad según BO-38. Las operaciones
distribuidas pueden desincronizarse; hasta resolver BO-27, mostrar estados
pendientes y no hacer compensaciones desde el navegador. Ver
[parte 4B](./especificacion-tecnica-de-implementacion-parte-4b.md).

## 6. Usuarios, promociones e indicadores

v1.0 FR-BO-009/010 requiere gestión de usuarios internos y roles; falta definir
el servicio y contrato que la hará efectiva. No asignar roles desde la
interfaz como si fuera suficiente.

Promociones e indicadores básicos figuran con prioridad «Alta» en v1.0;
no se debe suponer que están implementados. Los reportes avanzados y
exportaciones están fuera del alcance inicial de esa versión. Confirmar reglas,
alcance y contratos antes de crear pantallas o cálculos.
