# Parte 5 — Implementación y pruebas

El orden siguiente es una **propuesta**, no un calendario aprobado. Las tareas,
dependencias y brechas se mantienen en el
[backlog de implementación](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md).
La ERF v1.0, sección 14, exige pruebas funcionales y de integración de procesos
críticos; no establece aquí porcentajes de cobertura ni plazos verificados.

## 1. Orden propuesto

1. **Contratos y decisiones:** conciliar fuentes; documentar y mapear la
   decisión de transferencias (solo ADMIN/MANAGER) a permisos técnicos; acordar
   identidad local, BFF y futura integración Supabase.
2. **Base y acceso:** inicializar frontend, BFF confiable, sesión y navegación
   por permisos. No implementar accesos simulados como si fueran seguros.
3. **Catálogo:** marcas, categorías, productos, variantes y publicación.
   Coordinar carga y eliminación física de imágenes.
4. **Inventario:** ubicación inicial confiable; balances; ajustes, entradas e
   historial; resolver el contrato de salida manual.
5. **Pedidos y pagos:** lista y detalle, acciones permitidas, pago y
   comprobantes. Ampliar contratos faltantes y corregir las brechas de pago
   en recogida y consistencia distribuida.
6. **Entregas y cierre:** completar ciclo manual de domicilio y retorno,
   usuarios/roles, auditoría, pruebas integradas y documentación operativa.

Promociones e indicadores básicos requieren decisión de alcance; v1.0 les
asigna prioridad «Alta». No establecer tiempos, equipo o fecha de salida como
hechos sin estimación aprobada.

## 2. Estrategia de pruebas propuesta

Seleccionar herramientas al inicializar el frontend. Separar:

- **Unitarias:** validación de formularios, representación de importes sin
  pérdida de precisión, estados y decisiones de interfaz.
- **Integración de interfaz y BFF:** contratos, manejo de 401/403/409,
  permisos denegados, errores de red, sesiones vencidas y respuestas parciales.
  Los dobles de prueba deben identificarse como tales.
- **Integración entre servicios reales:** catálogo, inventario, Commerce,
  autenticación y BFF configurados localmente; verificar contratos, estados y
  persistencia de los flujos que existan.
- **Extremo a extremo:** recorrer flujos de usuario implementados y accesibilidad
  básica con teclado, estados y foco. No confundir un flujo simulado con
  integración real.

Las pruebas con PostgreSQL deben usar una base dedicada de pruebas y seguir los
README de cada servicio. No ejecutar migraciones o limpieza sobre bases de
usuario o compartidas sin autorización.

## 3. Casos críticos

| Área | Comprobación |
| --- | --- |
| Seguridad | Identidad inválida, rol sin permiso, encabezados de actor falsificados y secreto inaccesible desde navegador. |
| Catálogo | Producto y variante válidos; precio como cadena; fallo de publicación y de almacenamiento de imágenes visible. |
| Stock | Entrada o ajuste con motivo y clave; reintento de la misma operación; conflicto y disponibilidad sin números negativos. |
| Pedidos | Filtros realmente disponibles (sin fecha en lista; Commerce no lo ofrece); snapshots históricos; transición inválida y reserva pendiente. |
| Pagos | Método y estado correctos; revisión/aprobación/rechazo de transferencias solo para ADMIN/MANAGER; efectivo en recogida conforme a v1.1 tras cerrar la brecha backend. |
| Entregas | Fallo con motivo, retorno con verificación física y nuevo intento con reserva; solo cuando el ciclo de domicilio exista. |
| Consistencia | Fallos entre Inventory y Commerce, verificación de estado incierto y recuperación una vez implementada. |
| Accesibilidad | Teclado, foco, etiquetas, mensajes de error, contraste y adaptación a pantalla. |

## 4. Criterio común de terminado propuesto

- Requisito y versión identificados; dependencias y decisiones resueltas.
- Contrato efectivo contrastado y diferencia funcional documentada.
- Autorización en servidor, errores visibles y datos sensibles protegidos.
- Pruebas pertinentes ejecutadas y resultados reportados; distinguir mocks de
  servicios reales y registrar cualquier prueba no ejecutada.
- Documentación y limitaciones actualizadas; no marcar un requisito como
  completo si depende de un contrato o capacidad que aún no existe.

No se declara un porcentaje de cobertura, SLA o plazo como alcanzado por esta
guía. Su definición requiere decisión del equipo y evidencia de ejecución.
