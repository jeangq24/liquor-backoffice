# Parte 4A — Checkout, pedidos, pagos y cancelaciones

El checkout pertenece al flujo comercial de Commerce y Storefront; el
backoffice consulta y opera los pedidos. Fuentes funcionales:
[ERF v1.0](../../Fase%20analisis/Requerimientos%20funcionales%20MVP%20v1.0.odt)
FR-COM-005 a 015 y FR-BO-003 a 005;
[ERF v1.1](../../Fase%20analisis/Requerimientos%20funcionales%20MVP%20v1.1.odt)
FR-COM-001 a 008, FR-ORD-001 a 006 y FR-PAY-001 a 007.
Estado actual: [README de Commerce](../../liquor-commerce-service/README.md),
[DTO](../../liquor-commerce-service/src/modules/commerce/dto/checkout.dto.ts)
y [servicio de pedidos](../../liquor-commerce-service/src/modules/orders/orders.service.ts).

## 1. Checkout: requisito y capacidad

La ERF v1.1 requiere compra de invitado o registrado, `DELIVERY` y `PICKUP`,
pago `CASH` o `BANK_TRANSFER`, precios calculados por backend y reserva
atómica del inventario. La cobertura de domicilio debe ser configurable.

Commerce implementa actualmente checkout **solo de invitado y recogida**.
Consulta Catalog para precios y posibilidad de compra y crea pedido, pago,
conversión de carrito y evento de reserva en una transacción local. La reserva
se procesa mediante outbox de forma asíncrona; no se debe representar un
estado pendiente como pedido completado.

El contrato de checkout exige `Idempotency-Key`: `202` indica reserva
pendiente; al repetir exactamente solicitud y clave, `200` indica que la
reserva ya no está pendiente ni fallida y hay que consultar los estados;
`409` puede indicar stock insuficiente o conflicto de clave. Esta interfaz es
de Commerce, no un contrato del BFF ya existente.

## 2. Bandeja y detalle

La ERF v1.0 FR-BO-003 requiere número, fecha, cliente, estado, método y estado
del pago, total y filtros de estado y fecha. Commerce lista con `status` y
`limit`, pero el resumen actual no incluye método ni estado del pago y no filtra
por fecha. No presentar esa lista como cumplimiento completo.

El detalle disponible contiene datos del comprador, ítems y precios históricos,
pagos, reserva y entrega cuando existe. v1.1 FR-ORD-002 también requiere
historial de operaciones: el contrato de detalle actual no lo expone. En la
interfaz deben mostrarse estados de carga, vacío y error; si falta un dato,
indicarlo sin inventarlo.

## 3. Estados y acciones

La ERF v1.1 describe:

```text
Recogida: PENDING → CONFIRMED → PREPARING → READY → PICKED_UP
Domicilio: PENDING → CONFIRMED → PREPARING → READY → ON_DELIVERY → DELIVERED
Fallo: ON_DELIVERY → DELIVERY_FAILED → RETURNED_TO_STORE
```

Desde `RETURNED_TO_STORE`, el requisito contempla un nuevo intento con nueva
reserva o cancelación. Antes de despacho, la cancelación libera la reserva.
Commerce implementa acciones sobre estos estados, sujetas a modalidad,
reserva, pago y permisos. La disponibilidad de acciones de domicilio no
significa que checkout ya cree pedidos `DELIVERY`.

El cliente no debe efectuar cambios arbitrarios de estado ni llamar
directamente a Inventory para realizar la transición de un pedido. Consultar
el detalle actualizado y enviar la acción mediante el BFF cuando exista;
Commerce valida las reglas. Un conflicto debe mostrarse y requerir actualización
del estado, no ocultarse ni repetirse indiscriminadamente.

| Estado actual | Acción de Commerce | Condición principal |
| --- | --- | --- |
| `PENDING` | `CONFIRM` | Reserva `RESERVED`. |
| `CONFIRMED` | `START_PREPARATION` | Reserva `RESERVED`. |
| `PREPARING` | `MARK_READY` | Reserva `RESERVED`. |
| `READY` | `PICKUP` o `DISPATCH` | Modalidad correspondiente, reserva `RESERVED` y transferencia aprobada cuando aplica. |
| `ON_DELIVERY` | `DELIVER` o `DELIVERY_FAILED` | Modalidad domicilio y reserva despachada; fallo requiere motivo. |
| `DELIVERY_FAILED` | `RETURN_TO_STORE` | Motivo y cantidades verificadas. |
| `RETURNED_TO_STORE` | `RETRY_DELIVERY` o `CANCEL` | Nueva reserva para reintento; cancelación sujeta a sus reglas. |

`CANCEL` también se admite desde `PENDING`, `CONFIRMED`, `PREPARING` y
`READY` con las restricciones de la sección 5. Esta tabla resume el código
actual: la respuesta del servicio es la autoridad para cada operación y la
tabla no reemplaza sus validaciones. La política de cancelación sigue
pendiente en la ERF v1.1.

## 4. Pagos

En v1.1, la transferencia se verifica en tienda antes de entregar; el efectivo
de domicilio se registra cuando llega el dinero a tienda; el de recogida se
registra antes o al entregar. Las compras solo se consideran ingreso recibido
cuando el pago está aprobado. No hay filtro de fecha en el listado de pedidos
(excluido del MVP; v1.0 FR-BO-003 lo requiere, pero Commerce no lo ofrece).
No hay pasarela ni conciliación automática en el MVP.

Commerce ofrece `SUBMIT_TRANSFER`, `APPROVE_TRANSFER`, `REJECT_TRANSFER` y
`RECORD_CASH`, cada una sujeta a método, estado y permiso. El servicio exige
transferencia aprobada antes de despacho o recogida. **Brecha:** la regla
actual de `PICKUP` no exige que un pago `CASH` esté aprobado, aunque v1.1
FR-PAY-004 requiere registrar efectivo antes o al entregar; coordinar su
validación con Commerce. Para este proyecto, solo ADMIN y MANAGER pueden
revisar, aprobar o rechazar transferencias; OPERATOR no. La regla resuelve la
diferencia de v1.1 en la implementación, pero su mapeo a permisos técnicos y
el acceso a comprobantes privados siguen pendientes. Consultar
[roles](./politica-roles-permisos.md).

Las transiciones actuales se definen en
[PaymentsService](../../liquor-commerce-service/src/modules/payments/payments.service.ts):

| Acción | Método | Estado anterior → posterior |
| --- | --- | --- |
| `SUBMIT_TRANSFER` | `BANK_TRANSFER` | `PENDING` → `UNDER_REVIEW` |
| `APPROVE_TRANSFER` | `BANK_TRANSFER` | `UNDER_REVIEW` → `APPROVED` |
| `REJECT_TRANSFER` | `BANK_TRANSFER` | `UNDER_REVIEW` → `REJECTED` |
| `RECORD_CASH` | `CASH` | `PENDING` → `APPROVED` |

El BFF debe autorizar cada acción con el permiso correspondiente. La UI
solicitará confirmación, mostrará el resultado real y volverá a consultar el
detalle cuando el resultado de una solicitud sea incierto.

## 5. Cancelación y reembolsos

La cancelación requiere motivo y permisos; Commerce rechaza cancelaciones
mientras la reserva inicial esté pendiente y después de un pago aprobado,
hasta definir la política de reembolso. Una orden despachada no se cancela
como si no hubiese salido: debe tratarse su retorno físico.

v1.0 FR-COM-012 asigna prioridad «Alta» al registro de devoluciones o
reembolsos y v1.1 excluye los procesos automatizados; esto no acredita una API
completa de reembolsos. No implementar un flujo de reembolso ficticio ni
prometer reversión automática. Coordinar con negocio y Commerce la política,
el contrato y la recuperación ante fallos.

## 6. Errores distribuidos

El outbox recupera la reserva inicial, pero el README de Commerce advierte que
cancelaciones, despachos y devoluciones aún pueden desincronizarse si
Inventory confirma y falla el registro local. Ante respuesta incierta, informar
y consultar el estado; no afirmar éxito ni iniciar una nueva operación distinta
sin revisar la recuperación. Su resolución está en BO-27 del
[backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md).
