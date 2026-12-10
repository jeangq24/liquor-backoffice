# Resumen ejecutivo — Backoffice

El backoffice está previsto para la operación de catálogo, inventario, pedidos,
pagos y usuarios. La ERF v1.1 también contempla el registro de entregas
manuales. Las fuentes y sus versiones se identifican en [README](./README.md).

## Estado al 9 de diciembre de 2026

- Los servicios Catalog, Inventory y Commerce contienen código y contratos
  locales. Su existencia no implica que todos los requisitos estén completos.
- El repositorio del backoffice aún no contiene frontend ni BFF.
- **Supabase es la implementación definitiva** en todos los ambientes
  (desarrollo, staging, producción). El proyecto se mantiene en local durante
  el desarrollo; la estrategia debe prepararse sin exponer credenciales
  internas y ser compatible con la migración a Supabase.
- Está aprobado que el único conjunto de roles sea ADMIN, MANAGER y OPERATOR;
  la matriz propuesta y su asignación a permisos técnicos siguen pendientes.
  Para este proyecto, solo ADMIN y MANAGER pueden revisar, aprobar o rechazar
  transferencias; OPERATOR no. La ERF v1.1 dice algo distinto, pero la decisión
  de implementación ya está tomada.
- **Ubicaciones:** Inventory no dispone de API para crearlas. Se crearán
  manualmente mediante SQL durante la inicialización, en tarea de gobernanza
  operativa. Ver [plan de inicialización](./inicializacion-base-datos.md).
- **Consistencia distribuida:** Operaciones distribuidas (cancelaciones, despachos,
  devoluciones) requieren estrategia coordinada de recuperación ante fallos
  (BO-27). Es una tarea técnica dentro del scope, no una limitación del MVP.
- **Domicilios:** El sistema permite registrar y actualizar estados de órdenes y
  pagos; la logística física (asignación, GPS, traslado) es 100% externa. El
  operario ingresa manualmente los resultados desde el terreno (BO-35).
- **Efectivo en recogida:** El backoffice se mantiene alineado con Commerce.
  Commerce permite recogida sin pago aprobado para efectivo (a diferencia de
  transferencias). No es una brecha sino una decisión operativa reflejada en
  el microservicio (BO-41).
- **Auditoría e historial operativo:** v1.1 requiere trazabilidad de acciones
  sensibles e historial en detalle del pedido. Es una tarea coordinada entre
  servicios (BO-38) para definir persistencia, consulta y validación de
  implementación actual. Dentro del scope del MVP.
- **Imágenes:** v1.0 FR-CAT-009 las incluye en el MVP. Catalog mantiene
  referencias. La implementación del almacenamiento físico (carga, eliminación)
  se ha aplazado por decisiones de infraestructura (BO-31). Se completará
  cuando la infraestructura esté disponible.
- Son necesarias decisiones y trabajo adicional para BFF, identidad local,
  usuarios, y la infraestructura de almacenamiento de imágenes.

No se dispone de una estimación aprobada de coste, equipo, plazo, retorno de
inversión o métricas de producción. No deben tratarse estimaciones antiguas
como compromisos.

## Decisiones y cambios registrados

| Fecha | Decisión | Documento |
| --- | --- | --- |
| 30 nov | Roles aprobados: ADMIN, MANAGER, OPERATOR | [Backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md) |
| 30 nov | Transferencias: solo ADMIN y MANAGER | [Backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md) |
| 7 dic | Pedidos sin filtro de fecha (Commerce no lo ofrece) | [Parte 2](./especificacion-tecnica-de-implementacion-parte-2.md), [Backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md) |
| 9 dic | Ubicaciones creadas manualmente con SQL | [Parte 2](./especificacion-tecnica-de-implementacion-parte-2.md), [Inicialización](./inicializacion-base-datos.md), [Backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md) |
| 9 dic | Domicilios: logística 100% externa; registro manual de estados (BO-35) | [Parte 2](./especificacion-tecnica-de-implementacion-parte-2.md), [Parte 4B](./especificacion-tecnica-de-implementacion-parte-4b.md), [Backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md) |
| 9 dic | Supabase: implementación final en todos los ambientes; desarrollo local compatible | [Parte 1](./especificacion-tecnica-de-implementacion-parte-1.md), [Parte 3](./especificacion-tecnica-de-implementacion-parte-3.md), [Backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md) |
| 9 dic | Efectivo en recogida: se mantiene alineado con Commerce (sin aprobación previa requerida) | [Parte 2](./especificacion-tecnica-de-implementacion-parte-2.md), [Backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md) |
| 9 dic | Auditoría e historial operativo: tarea coordinada entre servicios (BO-38) | [Parte 2](./especificacion-tecnica-de-implementacion-parte-2.md), [Parte 3](./especificacion-tecnica-de-implementacion-parte-3.md), [Backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md) |
| 9 dic | Imágenes: en el MVP; almacenamiento aplazado por infraestructura (BO-31) | [Parte 2](./especificacion-tecnica-de-implementacion-parte-2.md), [Backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md) |

## Próximas decisiones

Revisar el [backlog propuesto](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md),
aprobar o corregir alcance y el resto de la matriz de permisos —sin ampliar el
conjunto de roles aprobado ni cambiar las decisiones sobre transferencias y
ubicaciones—, acordar cómo funcionará la identidad local y el BFF, planificar
las brechas de los servicios (BO-27 para consistencia distribuida, BO-35 para
entregas, BO-38 para auditoría), y comprometer fechas antes de salida a
producción.
