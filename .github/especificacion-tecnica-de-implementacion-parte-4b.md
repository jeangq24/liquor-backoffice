# Parte 4B — Operación de entregas e inventario

Fuentes: [ERF v1.1](../../Fase%20analisis/Requerimientos%20funcionales%20MVP%20v1.1.odt),
FR-INV-001 a 007, FR-ORD-003 a 006 y FR-BO-002/004;
[Commerce](../../liquor-commerce-service/README.md) e
[Inventory](../../liquor-inventory/README.md). Este documento no describe
un servicio de carriers, GPS, broker ni tracking en tiempo real implementado.

## 1. Flujo operativo requerido

1. Consultar la orden y sus datos disponibles. La autorización se valida en
   servidor, no únicamente en el menú.
2. Confirmar y preparar según estado y reserva. En `READY`, gestionar recogida
   o salida a domicilio según modalidad y reglas de pago.
3. Para domicilio, el operario registra en el sistema el resultado de la
   entrega desde el terreno: entrega exitosa o intento fallido con motivo.
   Si falla, recibir físicamente la mercancía y comprobar cantidades y aptitud
   antes de reintegrar unidades. La ERF v1.1 prevé `RETURNED_TO_STORE`.
4. Si hay nuevo intento, verificar disponibilidad y realizar nueva reserva;
   alternativamente, cancelar según permisos y política. No tratar una orden
   despachada como una cancelación previa a la salida.
5. Registrar actor y fecha de acciones sensibles; el diseño de auditoría
   durable y consulta de historial aún debe completarse.

**Nota operativa:** La logística física de domicilio (asignación de domiciliarios,
GPS, seguimiento, traslado) es 100% externa al sistema. El operario o
domiciliario reporta manualmente los resultados en el backoffice. El sistema
administra únicamente los estados y cambios de inventario resultantes.

## 2. Integración existente

Commerce implementa acciones `DISPATCH`, `PICKUP`, `DELIVER`,
`DELIVERY_FAILED`, `RETURN_TO_STORE` y `RETRY_DELIVERY`; Inventory tiene
operaciones internas para despacho y devoluciones. El retorno exige motivo y
artículos con cantidades recibidas y reintegrables. Commerce coordina las
llamadas de inventario y controla transiciones. El navegador no debe llamar
a Inventory para modificar directamente el stock de un pedido.

El MVP no requiere que Commerce cree completamente un flujo logístico externo
(asignación automática, GPS, seguimiento en tiempo real). El sistema debe
permitir registrar y actualizar estados de órdenes y pagos; estos cambios
disparan los ajustes de inventario correspondientes. El operario ingresa
manualmente los resultados de las acciones logísticas desde el terreno.

## 3. Consistencia y recuperación

Las escrituras implementadas de Inventory utilizan claves de idempotencia y
son transaccionales dentro del dominio. Commerce cuenta con outbox para
recuperar la reserva inicial del checkout. Cuando operaciones posteriores
(cancelaciones, despachos, devoluciones) fallan entre servicios, se requiere
una estrategia de reconciliación y recuperación coordinada (BO-27 del
[backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md)).

Hasta resolver BO-27, la interfaz debe mostrar estados inciertos como pendientes
de resolución, no hacer operaciones compensatorias desde el navegador, y seguir
el procedimiento operativo que se acuerde con el equipo. No afirmar que existe
una saga, broker, cola de errores o reconciliación automática hasta que se
implementen. La distribución técnica original no incluye un broker para el MVP;
se decidirá si es necesario al implementar la estrategia de recuperación.

## 4. Validaciones propuestas

- Orden sin permiso o en estado inválido: backend rechaza y la interfaz
  informa el resultado sin cambiar ficticiamente el estado.
- Fallo de entrega: motivo obligatorio; retorno con cantidades verificadas;
  no reintegrar cantidad no apta.
- Nuevo intento: reserva nueva y disponibilidad suficiente.
- Fallo entre servicios: comprobar que la interfaz no declara éxito y que la
  estrategia de recuperación, una vez implementada, reconcilia ambos dominios.
- Pago y modalidad: validar las condiciones aplicables antes de entrega.

Los escenarios deben ejecutarse contra servicios reales además de dobles de
prueba; la mera existencia de esta lista no prueba que se hayan ejecutado.
