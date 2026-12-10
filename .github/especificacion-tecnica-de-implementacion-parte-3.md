# Parte 3 — Seguridad, autenticación y autorización

Fuentes: [política original](../../Fase%20analisis/Politica%20de%20roles%20y%20permisos.odt),
secciones 3, 5 a 9; [ERF v1.0](../../Fase%20analisis/Requerimientos%20funcionales%20MVP%20v1.0.odt),
FR-BO-001/002 y 009/010; [ERF v1.1](../../Fase%20analisis/Requerimientos%20funcionales%20MVP%20v1.1.odt),
FR-PAY-002 y FR-BO-003. La política está marcada como propuesta.

## 1. Identidad: prevista frente a implementación

La arquitectura final utiliza Supabase Auth (OAuth 2.0, JWT) para todos los
ambientes. El proyecto se mantiene en local durante el desarrollo; el mecanismo
local debe prepararse sin exponer credenciales internas de los servicios, y
debe ser compatible con la migración a Supabase. No existe aún un frontend ni
un BFF de identidad implementado en este repositorio. Acordar la estrategia
local sin presentar sesiones simuladas como autorización real de producción.

Las rutas administrativas actuales de Catalog, Inventory y Commerce confían
en un llamador interno que aporta una credencial y permisos; no debe asumirse
que validen el JWT del usuario final. La
[guía de integración](./guia-integracion-microservicios.md) identifica sus
encabezados. La topología y validación de identidad del BFF están pendientes.

## 2. Flujo que debe cumplir el diseño

1. El usuario administrativo se autentica mediante el mecanismo aprobado.
2. Un componente de confianza valida la identidad y resuelve los permisos
   desde una fuente confiable, no desde valores enviados libremente por el
   navegador.
3. La solicitud se autoriza en servidor según operación y alcance; se envía al
   servicio únicamente el contexto confiable y la credencial requerida.
4. El servicio aplica sus guardas y reglas de negocio. La interfaz solo
   presenta opciones acordes con el permiso conocido y maneja el rechazo.
5. Se registra la operación sensible según la política y el diseño de auditoría.

No enviar tokens internos al navegador ni a variables públicas de frontend.
Aplicar denegación por defecto, separación de privilegios y protección de
sesión. Diseñar CSRF cuando se usen cookies y CORS según la topología aprobada.
El mecanismo local no debe servir como autorización de producción.

## 3. Roles y decisión sobre transferencias

El conjunto aprobado para el proyecto es `ADMIN`, `MANAGER` y `OPERATOR`;
no se deben introducir otros roles. Esta aprobación no convierte la política
original en una política aprobada: las descripciones y la matriz de operaciones
siguen siendo una propuesta. La [política resumida](./politica-roles-permisos.md)
señala los permisos por resolver.

La decisión de este proyecto es que únicamente ADMIN y MANAGER pueden revisar,
aprobar o rechazar transferencias; OPERATOR no puede realizar estas acciones.
Esto sigue la política original, secciones 5.3 y 6, y v1.0 FR-COM-010. Aunque
v1.1 FR-PAY-002 y FR-BO-003 atribuyen validación al operador, esa discrepancia
queda resuelta para la implementación y no debe traducirse en permisos para
OPERATOR. Esta decisión no aprueba el resto de la matriz: sus operaciones y
mapeo a permisos técnicos todavía deben validarse.

## 4. Permisos técnicos

Los nombres efectivos y controles por operación están en el código:
[Catalog](../../liquor-catalog/src/common/security/catalog-permissions.ts),
[Inventory](../../liquor-inventory/src/modules/stock-movement/stock-movement.controller.ts)
y [Commerce](../../liquor-commerce-service/src/modules/commerce/commerce-permissions.constants.ts).
Los permisos técnicos no se asignan automáticamente a los roles aprobados:
se debe validar la correspondencia de cada operación con la matriz antes de
implementar autorización. No copiar una matriz frontend como fuente de
autoridad.

## 5. Protección de datos y auditoría

- Validar los datos entrantes tanto en la interfaz para usabilidad como en el
  servicio responsable. Mostrar errores sin exponer secretos o datos personales.
- No registrar JWT, tokens internos, credenciales ni comprobantes en logs.
- El diseño debe registrar actor, operación, recurso y fecha para acciones
  sensibles (v1.1 FR-BO-004 y FR-ORD-002). Esta es una tarea coordinada entre
  servicios (BO-38) para validar persistencia durable, consulta e implementación
  de historial. Catalog registra cambios en logs de aplicación; se requiere
  validar que la trazabilidad esté completa entre servicios.
- Proteger el acceso a comprobantes y documentos privados; el contrato de
  almacenamiento y consulta aún debe definirse.

## 6. Verificaciones mínimas

Probar rechazos por identidad ausente o inválida, sesión vencida, usuario sin
permiso y contexto de actor falsificado; comprobar que el navegador no obtiene
credenciales internas. Verificar permisos de operaciones sensibles tanto en el
BFF como en los servicios, y la trazabilidad real una vez implementada.
