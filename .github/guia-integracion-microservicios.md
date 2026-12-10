# Integración con los microservicios

**Corte:** 30 de noviembre de 2026. Esta guía describe contratos observados
en el código y README, no un BFF existente. Las rutas pueden cambiar: consultar
Swagger y el código de la versión desplegada antes de implementar. Las fuentes
funcionales y decisiones pendientes se encuentran en el [README](./README.md).

## 1. Límite de confianza

Los siguientes contratos administrativos e internos son para un llamador
confiable, **no para JavaScript en el navegador**. El componente que se diseñe
como BFF debe autenticar al usuario, resolver sus permisos desde una fuente
confiable, autorizar la acción, proteger tokens y transmitir el contexto que
requiere cada servicio. No copiar los encabezados de identidad o permisos que
envíe un navegador. La ubicación, despliegue, contrato frontend–BFF e identidad
local siguen sin definir.

| Servicio | Credencial y contexto requeridos |
| --- | --- |
| Catalog administrativo | Bearer `CATALOG_INTERNAL_API_TOKEN`, `X-Actor-Id` y `X-Actor-Permissions`; permisos por operación. |
| Inventory interno | Bearer `INTERNAL_API_TOKEN` y `X-Actor-Permissions`; entradas, ajustes, liberaciones, despachos y devoluciones requieren `X-Actor-Id` UUID v4. |
| Commerce pedidos/pagos | Bearer `COMMERCE_INTERNAL_API_TOKEN`, `X-Actor-Id` UUID v4 y `X-Actor-Permissions`. |

Los permisos se envían separados por comas. Cada servicio valida su credencial
y las reglas implementadas, pero no debe presumirse validación directa de JWT
de Supabase o existencia real del actor. Las credenciales de Commerce hacia
Catalog e Inventory son diferentes del contrato navegador–BFF y no deben
reutilizarse o exponerse por conveniencia.

## 2. Catalog

Fuente: [README de Catalog](../../liquor-catalog/README.md),
[controlador de productos](../../liquor-catalog/src/modules/products/products.controller.ts),
[variantes](../../liquor-catalog/src/modules/variants/variants.controller.ts),
[permisos](../../liquor-catalog/src/common/security/catalog-permissions.ts).

| Recurso | Rutas administrativas existentes |
| --- | --- |
| Marcas | `GET`/`POST /admin/v1/brands`; `GET`/`PATCH /admin/v1/brands/:id`; `PATCH .../:id/activate` y `.../:id/deactivate`. |
| Categorías | `GET`/`POST /admin/v1/categories`; `GET .../tree`, `.../slug/:slug`, `.../:id`; `PATCH .../:id`, `.../:id/activate` y `.../:id/deactivate`. |
| Productos | `GET`/`POST /admin/v1/products`; `GET .../slug/:slug`, `.../:id`; `PATCH .../:id`, `.../:id/publish` y `.../:id/archive`. |
| Variantes | `GET`/`POST /admin/v1/products/:productId/variants`; `GET`/`PATCH /admin/v1/variants/:id`; `PATCH .../:id/activate` y `.../:id/deactivate`. |
| Imágenes | `GET`/`POST /admin/v1/products/:productId/images`; `GET`/`PATCH`/`DELETE /admin/v1/images/:id`. El borrado responde 503 mientras no exista eliminación física. |

Las listas administrativas utilizan `page`, `limit` y devuelven
`{items, page, limit, total}`; el árbol no se pagina. Filtros admitidos:
marcas `search`, `isActive`; categorías `search`, `isActive`, `parentId`;
productos `search`, `status`, `brandId`, `categoryId`, `isFeatured`;
variantes `search`, `isActive`; imágenes `variantId`, `isPrimary`.

Los permisos se agrupan como `catalog.brands.*`, `catalog.categories.*` y
`catalog.products.*`; `activate` exige `update`, y `deactivate` o `archive`
exigen `deactivate`. Las operaciones de variantes e imágenes utilizan permisos
de productos. Consultar cada decorador para la acción concreta. Las imágenes
son referencias; no asumir carga física ni URLs públicas.

Producto: `name` y `slug` son obligatorios en el DTO de creación; otros
atributos pueden ser opcionales. Variante: `name`, `sku` y `priceCop` son
obligatorios; el precio es una cadena entera COP positiva. Revisar
[DTO de producto](../../liquor-catalog/src/modules/products/dto/product.dto.ts)
y [DTO de variante](../../liquor-catalog/src/modules/variants/dto/variant.dto.ts)
para límites y validaciones actuales.

## 3. Inventory

Fuente: [README de Inventory](../../liquor-inventory/README.md),
[controlador de balances](../../liquor-inventory/src/modules/stock-balance/stock-balance.controller.ts)
y [DTO de movimientos](../../liquor-inventory/src/modules/stock-movement/dto/stock-movement.dto.ts).

| Método y ruta interna | Permiso | Uso |
| --- | --- | --- |
| `GET /internal/v1/stock/availability` | `inventory.stock.read` | Disponibilidad de 1 a 100 `variantIds` para un `locationId`. |
| `GET /internal/v1/stock/balances` | `inventory.stock.read` | Balances de un `locationId`. |
| `GET /internal/v1/stock/variants/:variantId` | `inventory.stock.read` | Balances de una variante. |
| `POST /internal/v1/stock/movements/entries` | `inventory.stock.adjust` | Entrada de existencias. |
| `POST /internal/v1/stock/movements/adjustments` | `inventory.stock.adjust` | Ajuste con dirección `IN` o `OUT`. |
| `GET /internal/v1/stock/movements` | `inventory.movements.read` | Historial filtrable. |
| `GET /internal/v1/stock/reservations/orders/:orderId` | `inventory.stock.read` | Reserva por pedido. |
| `GET /internal/v1/stock/returns/orders/:orderId` | `inventory.stock.read` | Devoluciones por pedido. |

Entradas y ajustes requieren `locationId`, `idempotencyKey`, `reason`, `items`
con `variantId` y cantidad positiva; el ajuste agrega `direction`. El
identificador de actor se envía en encabezado. La clave pertenece al cuerpo
en este contrato; no confundirla con el encabezado del checkout de Commerce.
El historial admite filtros por ubicación, variante, pedido, reserva,
devolución, actor, tipo y fechas; usa `limit` y `offset`.

Las operaciones de reserva, liberación, despacho y devolución también existen,
pero para un pedido deben ser coordinadas por Commerce, no duplicadas por la
interfaz. Inventory no ofrece actualmente una API para crear ubicaciones y
los flujos de stock aún no invocan el cliente de Catalog para validar variantes.
Confirmar con negocio si un ajuste de salida cubre el requisito de salida manual.

## 4. Commerce

Fuente: [README de Commerce](../../liquor-commerce-service/README.md),
[controlador](../../liquor-commerce-service/src/modules/commerce/commerce.controller.ts),
[DTO](../../liquor-commerce-service/src/modules/commerce/dto/checkout.dto.ts),
[mapeo de respuesta](../../liquor-commerce-service/src/modules/commerce/commerce-response.mapper.ts).
Prefijo: `/api/commerce`.

| Método y ruta | Permiso | Uso |
| --- | --- | --- |
| `GET /api/commerce/orders` | `commerce.orders.read` | Pedidos recientes; `status` opcional y `limit` de 1 a 100. |
| `GET /api/commerce/orders/:orderId` | `commerce.orders.read` | Pedido, ítems, pagos y entrega disponible. |
| `POST /api/commerce/orders/:orderId/actions` | `commerce.orders.update_status` | Acción; `CANCEL` añade `commerce.orders.cancel`, `RETURN_TO_STORE` añade `inventory.stock.return`. |
| `GET /api/commerce/payments/:paymentId` | `commerce.payments.read` | Detalle del pago. |
| `POST /api/commerce/payments/:paymentId/actions` | Depende de la acción | Cambiar estado del pago. |

Acciones de pedido: `CONFIRM`, `START_PREPARATION`, `MARK_READY`, `DISPATCH`,
`PICKUP`, `DELIVER`, `DELIVERY_FAILED`, `RETURN_TO_STORE`, `RETRY_DELIVERY`
y `CANCEL`. `CANCEL`, `DELIVERY_FAILED` y `RETURN_TO_STORE` requieren `reason`;
el retorno requiere `items` con `variantId`, `quantityReceived` y
`quantityRestockable`. La API comprueba estado, modalidad y otras reglas.

Acciones de pago: `SUBMIT_TRANSFER` y `REJECT_TRANSFER` requieren
`commerce.payments.review`; `APPROVE_TRANSFER`, `commerce.payments.approve`;
`RECORD_CASH`, `commerce.payments.record_cash`. El DTO acepta `action` y
`reference` opcional. No hay listado general de pagos en la API documentada.

La lista de pedidos no expone método ni estado del pago y no filtra por fecha.
Los importes del detalle se transmiten como cadenas enteras COP. Checkout solo
admite invitado y recogida; `202` de reserva no es confirmación final. El
outbox recupera la reserva inicial, no las demás operaciones distribuidas.

## 5. Errores, idempotencia y observabilidad

Mostrar por separado error de validación, autenticación, permisos, conflicto
de negocio, recurso inexistente e indisponibilidad. No revelar tokens ni
cabeceras internas. No convertir errores en listas vacías o éxito. En
escrituras, no reintentar automáticamente sin garantías específicas de
idempotencia; conservar exactamente la clave y la carga donde el contrato
lo requiera. Un fallo de red puede dejar un resultado incierto: consultar o
escalar según la operación y la estrategia de recuperación acordada.

Para pruebas reales consultar las instrucciones y Swagger de cada servicio.
Los puertos y configuración son de entorno; no se deben introducir secretos
reales en documentación, frontend ni control de versiones.
