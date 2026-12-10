# Parte 1 — Alcance y arquitectura del backoffice

**Corte:** 30 de noviembre de 2026. **Estado:** guía de implementación;
decisiones pendientes indicadas explícitamente. No acredita ejecución ni
aprobación, excepto la decisión de que el conjunto de roles se limita a
`ADMIN`, `MANAGER` y `OPERATOR`.

## 1. Objetivo y fuentes

Construir la aplicación administrativa para operar catálogo, inventario,
pedidos, pagos y usuarios, sin trasladar reglas transaccionales al navegador.
La referencia funcional es la [ERF v1.0](../../Fase%20analisis/Requerimientos%20funcionales%20MVP%20v1.0.odt)
y su [actualización v1.1](../../Fase%20analisis/Requerimientos%20funcionales%20MVP%20v1.1.odt);
la [distribución técnica](../../Fase%20analisis/Distribucion%20tecnica.odt)
describe la arquitectura prevista. La [política original](../../Fase%20analisis/Politica%20de%20roles%20y%20permisos.odt)
está en estado de propuesta; únicamente está aprobado el conjunto de roles
`ADMIN`, `MANAGER` y `OPERATOR`, no su matriz de permisos. [README](./README.md)
explica las fuentes y su uso; el
[backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md)
es un plan propuesto.

## 2. Alcance funcional

| Dominio | Requisitos de análisis | Estado observado |
| --- | --- | --- |
| Acceso | v1.0 FR-BO-001/002 y FR-BO-009/010: autenticación, permisos y usuarios administrativos. | No hay frontend ni servicio de identidad administrativa validado en el repositorio del backoffice. |
| Catálogo | v1.0 FR-CAT-001 a 009: productos, marcas, categorías, variantes, precios e imágenes. | Catalog ofrece APIs administrativas; la carga y eliminación física de imágenes están pendientes. |
| Inventario | v1.0 FR-INV-001 a 006 y FR-BO-006 a 008: balances, entradas, salidas, ajustes e historial. | Inventory ofrece balances, entradas, ajustes e historial; la ubicación debe existir. Verificar si un ajuste `OUT` cubre la salida manual. |
| Pedidos y pagos | v1.0 FR-BO-003 a 005 y FR-COM-009 a 011; v1.1 FR-ORD-001 a 006 y FR-PAY-001 a 006. | Commerce ofrece `status` y `limit` para listar pedidos; no ofrece filtro por fecha. Los comprobantes de transferencia y el detalle de pagos en la lista siguen sin implementación. |
| Entregas | v1.1 FR-BO-002 y FR-ORD-005: operación manual, fallo y retorno físico. | Hay acciones internas; el checkout actual solo admite recogida, por lo que no demuestra el flujo completo de domicilio. |
| Promociones e indicadores | v1.0 FR-BO-011 a 013 y FR-REP-001 a 003 tienen prioridad «Alta». | Alcance detallado y contratos deben confirmarse; no se presentan como funciones existentes. |

La ERF v1.1 excluye pasarela de pago, asignación automática de domiciliarios,
GPS y seguimiento en tiempo real, vencimiento automático de reservas,
devoluciones y reembolsos automatizados y múltiples sucursales operativas.
La operación manual de pedidos y entregas no equivale a logística automatizada.

## 3. Arquitectura: prevista y situación actual

La distribución técnica plantea dos frontends, tres servicios, reverse proxy
y Supabase para PostgreSQL, Auth y Storage. El proyecto se mantiene en local
durante el desarrollo; Supabase es la implementación definitiva en todos los
ambientes (desarrollo, staging, producción). La estrategia de identidad local
debe prepararse sin exponer credenciales internas de los servicios, y debe ser
compatible con la migración a Supabase. Los servicios usan PostgreSQL local
actualmente.

Los contratos internos de los servicios requieren credenciales de servicio y
permisos de actor proporcionados por un llamador confiable. No verifican por sí
solos la identidad del navegador. La adaptación necesaria para esos contratos
es un **BFF o componente de confianza equivalente**, que autentique al usuario,
resuelva permisos en servidor y proteja las credenciales:

```text
Navegador administrativo
         |
         v
BFF confiable (pendiente de diseño e implementación)
         |
         +-- Catalog: rutas administrativas
         +-- Inventory: rutas internas
         +-- Commerce: rutas internas de pedidos y pagos
```

La distribución original contempla un reverse proxy, no un API Gateway
personalizado, y prevé validación JWT en NestJS. El BFF es una necesidad
derivada de los contratos actuales, no un componente ya aprobado o desplegado;
decidir dónde vive, cómo valida la identidad y cómo se relaciona con el reverse
proxy. Un proxy que solo reenvía tráfico no reemplaza autenticación ni
autorización. La [parte 3](./especificacion-tecnica-de-implementacion-parte-3.md)
detalla los controles.

## 4. Tecnologías y organización

La distribución técnica propone React, TypeScript, Vite, Tailwind CSS, React
Router, TanStack Query, React Hook Form y Zod; la biblioteca de componentes está
pendiente. Son elecciones previstas, **no dependencias instaladas ni versiones
confirmadas**. El diseño visual, herramientas de pruebas y versiones deben
acordarse al inicializar el proyecto; no hay comandos del frontend que puedan
validarse todavía. Los servicios existentes usan NestJS, Drizzle y PostgreSQL.

Organizar por funcionalidades de negocio y separar vistas, estado, contratos
y adaptadores. La estructura definitiva de carpetas es una decisión de
implementación, no un árbol existente. La interfaz no consulta tablas de otros
dominios ni altera directamente datos de Catalog, Commerce o Inventory.

## 5. Restricciones de diseño

- El backend es la autoridad para permisos, precios, estados e inventario; los
  controles de interfaz son complementarios.
- Las respuestas de precios y montos COP se representan como cadenas enteras
  en los contratos consultados; evitar pérdida de precisión.
- Mostrar carga, vacío, éxito y errores explícitos; conservar formularios ante
  errores recuperables y no asumir éxito de una operación con resultado incierto.
- No afirmar capacidad de imágenes, roles, auditoría o entrega a domicilio solo
  porque exista un campo o endpoint relacionado.
- Revisar antes de cada tarea los contratos reales y la
  [guía de integración](./guia-integracion-microservicios.md).

## 6. Decisiones y brechas

El mecanismo de identidad local, el BFF, la fuente de roles y el mapeo de la
decisión de transferencias a permisos técnicos, la administración de usuarios,
Storage, el panel completo de pedidos, la auditoría y la recuperación
distribuida siguen pendientes. La lista detallada y sus dependencias se encuentran en el
[backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md).
La existencia de esta guía no constituye aprobación ni cierre de dichas tareas.

La ERF v1.1, sección 7, deja también pendientes las zonas y tarifas de
domicilio, horarios, política de cancelación, tratamiento de pagos recibidos,
reintentos, verificación de mayoría de edad y entrega, notificaciones, puntos
de recogida y tratamiento de mercancía no apta. No codificar esas decisiones
como reglas definitivas sin aprobación.
