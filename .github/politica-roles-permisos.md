# Roles y permisos — resumen trazable

**Fuente:** [Política de roles y permisos original](../../Fase%20analisis/Politica%20de%20roles%20y%20permisos.odt),
secciones 4 a 7. La decisión vigente aprueba únicamente el conjunto de roles
`ADMIN`, `MANAGER` y `OPERATOR`. La política original conserva su estado de
«Propuesta para implementación del MVP»: esta decisión no aprueba sus
descripciones, matriz de permisos ni modelo de implementación. Los roles
Support y Accountant de una versión anterior de este archivo no estaban
sustentados y se han retirado.

## 1. Conjunto aprobado y definiciones propuestas

Los únicos identificadores de rol aprobados son:

- `ADMIN`
- `MANAGER`
- `OPERATOR`

La política original propone las siguientes descripciones, aún pendientes de
validación como reglas de autorización:

- **ADMIN:** administración integral, usuarios y asignación de roles.
- **MANAGER:** supervisión comercial y operativa; no administra roles ni
  configuración de seguridad.
- **OPERATOR:** actividades operativas de pedidos e inventario; sin gestión
  de usuarios, precios, promociones ni métricas financieras.

Los clientes registrados o invitados no reciben roles administrativos por
utilizar la tienda. El domiciliario no requiere rol ni acceso al sistema en
el MVP.

## 2. Matriz de la fuente original

La tabla resume la sección 6 de la política original. «Sí» representa el
máximo previsto por esa propuesta, sujeto a las reglas de cada recurso. La
decisión del proyecto aprueba únicamente la asignación a ADMIN y MANAGER de
la revisión, aprobación o rechazo de transferencias; no aprueba el resto de
esta matriz. **La tabla no constituye un mapeo técnico ya implementado.**

| Operación | ADMIN | MANAGER | OPERATOR |
| --- | :---: | :---: | :---: |
| Consultar productos | Sí | Sí | Sí |
| Crear, editar o desactivar productos | Sí | Sí | No |
| Gestionar categorías, marcas, presentaciones y SKU | Sí | Sí | No |
| Modificar precios y gestionar imágenes | Sí | Sí | No |
| Consultar existencias, movimientos y ubicaciones | Sí | Sí | Sí |
| Registrar entradas, salidas y ajustes | Sí | Sí | Sí |
| Administrar ubicaciones | Sí | Sí | No |
| Consultar pedidos, detalles y datos de entrega | Sí | Sí | Sí |
| Actualizar estados operativos | Sí | Sí | Sí |
| Cancelar pedidos y modificar datos de contacto | Sí | Sí | No |
| Consultar pagos y registrar efectivo | Sí | Sí | Sí |
| Revisar comprobantes, aprobar o rechazar transferencias | Sí | Sí | No |
| Registrar devoluciones de pagos | Sí | Sí | No |
| Consultar promociones | Sí | Sí | Sí |
| Crear, editar, desactivar promociones o gestionar cupones | Sí | Sí | No |
| Consultar, crear o desactivar usuarios internos; asignar roles | Sí | No | No |
| Consultar perfiles de clientes | Sí | Sí | No |
| Modificar roles y permisos | Sí | No | No |
| Consultar métricas operativas, comerciales y financieras | Sí | Sí | No |
| Consultar auditoría y administrar seguridad | Sí | No | No |

La [ERF v1.1](../../Fase%20analisis/Requerimientos%20funcionales%20MVP%20v1.1.odt),
FR-PAY-002 y FR-BO-003, atribuye validación de transferencias al operador.
Para este proyecto, la decisión explícita es que revisar, aprobar o rechazar
transferencias corresponde únicamente a ADMIN y MANAGER; OPERATOR no tendrá
esas facultades. Esta decisión resuelve la diferencia para la implementación,
sin modificar el texto de la ERF v1.1 ni aprobar el resto de la matriz.

## 3. Permisos reales y brechas

La política propone identificadores `dominio.recurso.acción`. Los permisos
efectivamente exigidos están en los controladores y constantes de
[Catalog](../../liquor-catalog/src/common/security/catalog-permissions.ts),
[Inventory](../../liquor-inventory/README.md) y
[Commerce](../../liquor-commerce-service/src/modules/commerce/commerce-permissions.constants.ts).
Sus nombres no prueban que exista una fuente central de asignación de roles.
Por ejemplo, Commerce separa `commerce.payments.review`,
`commerce.payments.approve` y `commerce.payments.record_cash`. La autorización
de `RETURN_TO_STORE` también exige `inventory.stock.return`.

Antes de implementar, validar la matriz propuesta y conciliar cada operación
con los permisos realmente exigidos; definir dónde se almacenan y resuelven
los roles en local. La futura integración Supabase sigue pendiente. Los servicios
confían en el contexto de actor entregado por un llamador confiable: los
permisos no se aceptan como verdad del navegador.

La auditoría y la administración de usuarios/roles necesitan contratos y
persistencia; no se consideran completas por existir este documento.
Ver [seguridad](./especificacion-tecnica-de-implementacion-parte-3.md) y
[backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md).
