# Backlog de implementación — liquor-backoffice

**Proyecto:** LicoresYaaa  
**Alcance:** Backoffice administrativo  
**Estado:** Plan propuesto; requisitos y limitaciones contrastados con las fuentes indicadas  
**Fecha:** 30 de noviembre de 2026

## 1. Contexto y fuentes

El repositorio del backoffice contiene documentación, pero no se encontró una
aplicación frontend ni un `package.json`. Las fases y prioridades P0/P1/P2 de
este archivo son una **propuesta de implementación**, no prioridades aprobadas
ni una modificación de los requisitos.

Fuentes funcionales revisadas:

- [Requerimientos funcionales MVP v1.0](./Requerimientos%20funcionales%20MVP%20v1.0.odt):
  requisitos por dominio, prioridades y exclusiones.
- [Requerimientos funcionales MVP v1.1](./Requerimientos%20funcionales%20MVP%20v1.1.odt):
  actualización del ciclo comercial sobre v1.0 y decisiones operativas.
  Los identificadores se reutilizan con significados distintos entre versiones;
  las referencias de este backlog siempre indican la versión.
- [Política de roles y permisos original](./Politica%20de%20roles%20y%20permisos.odt):
  matriz de tres roles; el propio documento indica que es una propuesta.
- [Distribución técnica](./Distribucion%20tecnica.odt) y
  [backlog original del MVP](./Baklog%20de%20desarrollo%20MVP%20v1.0.odt).

Para capacidades actuales se consultaron los README y controladores de
[Catalog](../liquor-catalog/README.md), [Inventory](../liquor-inventory/README.md)
y [Commerce](../liquor-commerce-service/README.md). Las APIs existentes no
demuestran que un requisito funcional esté completo de extremo a extremo.
No se ejecutaron servicios ni pruebas durante esta revisión documental.

La documentación de `.github` del backoffice fue revisada después de
identificar afirmaciones sin respaldo; sirve como guía, no sustituye las
fuentes originales ni el código actual. Una versión anterior de la
[política del backoffice](../liquor-backoffice/.github/politica-roles-permisos.md)
había añadido dos roles sin respaldo; se retiraron. El Markdown de requisitos
también contiene diferencias frente a los ODT originales y no se usa para
resolverlas automáticamente.

## 2. Decisiones y riesgos previos

1. **BFF confiable:** las APIs administrativas requieren credenciales internas
   y contexto de actor confiable. El navegador no debe llamar directamente a
   estas rutas. Debe decidirse dónde vivirá y cómo se desplegará el BFF.
2. **Roles:** queda aprobado que los únicos roles del proyecto son `ADMIN`,
   `MANAGER` y `OPERATOR`. Los cinco roles de la política generada fueron un
   error de documentación, no un requisito. Esta decisión cierra únicamente
   los nombres y el conjunto de roles: la política original sigue siendo una
   propuesta y su matriz debe validarse y mapearse a los permisos técnicos.
   No existe aquí una implementación de roles validada.
3. **Transferencias:** la decisión para este proyecto es que únicamente
   ADMIN y MANAGER pueden revisar, aprobar o rechazar transferencias;
   OPERATOR no puede hacerlo. Esto sigue la política original, secciones 5.3
   y 6, y v1.0, FR-COM-010. v1.1, FR-PAY-002 y FR-BO-003, discrepa al atribuir
   validación al operador; se conserva esa diferencia como antecedente, pero
   no queda pendiente de decisión. Falta mapear la decisión a permisos
   técnicos; no implica que ya esté implementada.
4. **Pedidos:** Commerce ofrece `status` y `limit`. El requisito v1.0,
   FR-BO-003, pide filtro por fecha, pero Commerce no lo implementa;
   no debe añadirse en el backoffice. La lista tampoco incluye método ni estado
   de pago en el contrato; el detalle sí contiene pagos. Ambos son campos que
   requieren ampliación del contrato de Commerce o serán excluidos del MVP.
5. **Ubicaciones:** Inventory requiere que las ubicaciones existan, pero no
   dispone actualmente de una API para crearlas. **Decisión:** Las ubicaciones
   se crearán manualmente mediante SQL durante la inicialización de la base de
   datos. Esto es una tarea de gobernanza operativa de alta gerencia, que debe
   completarse antes de usar el sistema. La opción de habilitar una interfaz
   o API de creación de ubicaciones en Inventory puede evaluarse en futuras
   versiones si el negocio lo requiere.
6. **Imágenes:** v1.0, FR-CAT-009, están incluidas en el MVP. Catalog mantiene
   referencias de imágenes. La implementación del almacenamiento físico (carga
   y eliminación) se ha aplazado por decisiones de infraestructura y se
   completará cuando la infraestructura esté disponible. No es una exclusión
   sino un aplazamiento coordinado con operaciones.
7. **Consistencia distribuida:** Commerce integra operaciones que pueden fallar
   parcialmente (cancelaciones, despachos, devoluciones). La recuperación de
   la reserva inicial mediante outbox no garantiza recuperación de estas
   operaciones. Esta es una tarea coordinada con Commerce para definir e
   implementar la estrategia de reconciliación y recuperación ante fallos
   distribuidos (BO-27). No es una limitación del MVP, sino un trabajo técnico
   necesario.
8. **Alcance:** v1.1 incluye operación manual de domicilios, intentos fallidos
   y retorno físico. El sistema permite registrar y actualizar estados de
   órdenes y pagos; la operatividad funciona al cambiar estos estados en la
   interfaz. El proceso logístico de domicilio (asignación de domiciliarios,
   GPS, seguimiento, entrega física) es 100% externo al sistema. El operario
   registra manualmente los resultados desde el terreno. Excluye GPS, aplicación
   de domiciliarios, asignación automática y pasarela de pago.
9. **Auditoría e historial operativo:** v1.1, FR-BO-004 y FR-ORD-002, requieren
   trazabilidad de acciones sensibles (actor, fecha, operación, recurso) e
   historial de operaciones en el detalle del pedido. Es una tarea coordinada
   entre servicios (BO-38) para definir persistencia, consulta y validación
   de brechas actuales. Dentro del scope del MVP.
10. **Estrategia de identidad y permisos:** El proyecto se mantiene en local
    durante el desarrollo. La arquitectura final utiliza Supabase en todos los
    ambientes (desarrollo, staging, producción). La estrategia local debe
    prepararse sin exponer credenciales internas de los servicios, y debe ser
    compatible con la migración a Supabase. No presentar la implementación
    local como la solución final de identidad.
11. **Efectivo en recogida:** v1.1, FR-PAY-004, requiere registrar el efectivo
    antes o al entregar. Commerce actualmente permite recogida sin pago aprobado
    para efectivo (a diferencia de transferencias). El backoffice se mantiene
    alineado con este comportamiento de Commerce. No es una brecha sino una
    decisión operativa reflejada en el microservicio.

## 3. Convenciones y forma de trabajo

- **P0:** bloquea una base segura o el MVP operativo.
- **P1:** funcionalidad importante del MVP o pendiente de confirmar.
- **P2:** posterior, opcional o pendiente de definición.
- **Dependencias:** tareas que deben terminar antes de iniciar la implementación.
- Las tareas bloqueadas pueden analizarse antes, pero no deben declararse
  terminadas mediante mocks.
- Asignar cada ID a un agente con la plantilla de la sección 10. Los criterios
  y dependencias de cada fila forman parte de su contexto de implementación.
- El orden de las fases indica una secuencia recomendada; tareas sin
  dependencias entre sí pueden ejecutarse en paralelo si no generan conflictos
  sobre los mismos archivos o contratos.

## 4. Fase 0 — Decisiones y contratos

| ID | Prioridad | Tarea | Dependencias | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| BO-01 | P0 | Conciliar especificaciones, requerimientos y APIs actuales. | Ninguna | Matriz por funcionalidad con requisito, contrato real, diferencias, responsable y decisión pendiente. Identificar qué entra al MVP. |
| BO-02 | P0 | Diseñar la arquitectura segura de autenticación y BFF. | BO-01 | Decisión aprobada sobre funcionamiento local (sin exponer credenciales internas), estrategia compatible con Supabase Auth (implementación final en todos los ambientes), ubicación del BFF, sesión con JWT, validación de identidad, permisos en servidor, CSRF/CORS según topología y custodia de secretos. |
| BO-03 | P0 | Validar matriz y asignación de permisos. | BO-01, BO-02 | Conservar únicamente los roles aprobados ADMIN, MANAGER y OPERATOR; aplicar la decisión de transferencias (solo ADMIN/MANAGER, nunca OPERATOR); validar el resto de la matriz propuesta, mapear operaciones a permisos técnicos y registrar aprobación. |
| BO-04 | P0 | Definir la dirección visual y los flujos principales. | BO-01 | Propuesta aprobada para navegación, tablas, formularios, estados y tokens; incluye escritorio, móvil y accesibilidad. No requiere crear aún una biblioteca completa. |

## 5. Fase 1 — Base ejecutable y acceso seguro

| ID | Prioridad | Tarea | Dependencias | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| BO-05 | P0 | Inicializar el proyecto frontend. | BO-02 | React, TypeScript y Vite configurados conforme a las decisiones aprobadas; desarrollo, build, lint y pruebas básicas ejecutables y documentados. |
| BO-06 | P0 | Implementar base mínima del BFF. | BO-02, BO-03 | Servicio ejecutable que valida identidad, resuelve permisos en servidor, maneja configuración y errores sin exponer credenciales. Pruebas de rechazo a solicitudes no autorizadas. |
| BO-07 | P0 | Implementar autenticación y sesión. | BO-05, BO-06 | Inicio y cierre de sesión; recuperación o expiración según diseño aprobado; rutas protegidas y pruebas de sesión válida, inválida y expirada. |
| BO-08 | P0 | Implementar layout y navegación administrativa. | BO-04, BO-05, BO-07 | Navegación adaptable, estado activo, acceso restringido por permisos y estados de carga y error accesibles. |
| BO-09 | P0 | Implementar cliente frontend–BFF y manejo de errores. | BO-05, BO-06 | Cliente tipado para el contrato del BFF; gestión explícita de errores de red, `401` y `403`, sin filtrar datos sensibles. |
| BO-10 | P1 | Crear componentes visuales compartidos necesarios. | BO-04, BO-05 | Botón, campo, mensajes y contenedor de contenido reutilizables, con teclado, estados y pruebas. Crear más componentes solo cuando una tarea los necesite. |

**Hito 1:** un usuario autorizado inicia sesión y accede al entorno
administrativo; un usuario sin permiso no accede a recursos protegidos.

## 6. Fase 2 — Primer flujo operativo: catálogo

Cada tarea incluye únicamente los endpoints BFF necesarios para ese flujo,
usando los contratos reales de Catalog.

| ID | Prioridad | Tarea | Dependencias | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| BO-11 | P0 | Listar y consultar marcas. | BO-08, BO-09 | Tabla con paginación y filtros soportados; estados de carga, vacío y error; permisos verificados en BFF. |
| BO-12 | P1 | Crear, editar y activar/desactivar marcas. | BO-11 | Formularios validados y acciones acordes al contrato; confirmación cuando corresponda y actualización posterior de la lista. |
| BO-13 | P0 | Listar y consultar categorías. | BO-08, BO-09 | Lista o árbol según contrato, incluyendo jerarquía, estados y restricciones de acceso. |
| BO-14 | P1 | Crear, editar y activar/desactivar categorías. | BO-13 | Gestión de jerarquía y errores devueltos por Catalog; sin permitir que el frontend sustituya sus validaciones. |
| BO-15 | P0 | Listar y consultar productos. | BO-08, BO-09 | Listado paginado con filtros realmente soportados y detalle con estado y datos comerciales. |
| BO-16 | P0 | Crear y editar productos. | BO-11, BO-13, BO-15 | Formulario conectado al contrato real, con selección de referencias y errores visibles; conserva datos ante fallos recuperables. |
| BO-17 | P0 | Administrar variantes y precios. | BO-16 | Listar, crear, editar y activar/desactivar variantes según contrato; importes COP sin pérdida de precisión y errores de negocio visibles. |
| BO-18 | P0 | Publicar y archivar productos. | BO-17 | Acciones disponibles por permiso y estado; se informa el rechazo del backend, incluida la falta de variantes activas. |

**Hito 2:** se puede crear un producto con variante y publicarlo mediante un
flujo seguro.

## 7. Fase 3 — Inventario

| ID | Prioridad | Tarea | Dependencias | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| BO-19 | P0 | Resolver el uso de ubicaciones de inventario. | BO-01, BO-06 | Ubicaciones creadas manualmente mediante SQL durante inicialización de BD (decisión registrada en [inicializacion-base-datos.md](./inicializacion-base-datos.md)). El BFF debe acceder a la lista de ubicaciones existentes desde Inventory mediante su API de consulta. No se requiere una API de creación en el MVP. |
| BO-20 | P0 | Consultar balances y disponibilidad. | BO-09, BO-17, BO-19 | Mostrar ubicación, variante, cantidad física, reservada y disponible usando los contratos reales de Inventory. |
| BO-21 | P0 | Registrar ajustes manuales. | BO-20 | Formulario con variante, ubicación, cantidad y motivo según contrato; autorización, confirmación y manejo de conflictos; balance actualizado tras éxito. |
| BO-22 | P0 | Registrar entradas y consultar movimientos. | BO-20 | v1.0, FR-INV-004 y FR-BO-008: entradas e historial según contratos, con errores y trazabilidad disponible; sin editar movimientos históricos. |

**Hito 3:** un usuario autorizado consulta existencias y realiza un ajuste
verificable.

## 8. Fase 4 — Pedidos y pagos

La referencia de integración es el contrato real de Commerce, no las rutas de
ejemplo de la especificación antigua.

| ID | Prioridad | Tarea | Dependencias | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| BO-23 | P0 | Listar pedidos recientes. | BO-08, BO-09 | Lista con `status` y `limit` según contrato actual de Commerce; sin filtro por fecha (Commerce no lo ofrece; excluido del MVP aunque v1.0 lo requiere). Estados de carga, vacío y error. |
| BO-24 | P0 | Consultar detalle de pedido. | BO-23 | Mostrar datos disponibles, ítems y precios históricos sin sustituirlos por datos actuales de Catalog. Registrar ausencia del historial operativo requerido por v1.1, FR-ORD-002. |
| BO-25 | P0 | Ejecutar acciones operativas de pedido. | BO-24 | Acciones y motivos según contrato real y permisos; confirmación, errores y actualización del detalle. No implementar orquestación de inventario en el navegador. |
| BO-26 | P0 | Consultar y gestionar el pago asociado. | BO-24 | Detalle y acciones de pago soportadas por Commerce, con permisos y confirmación; no asumir que existe un listado general de pagos. |
| BO-27 | P0 | Resolver confiabilidad de acciones distribuidas. | BO-01 | Tarea coordinada con Commerce: definir e implementar recuperación para los fallos identificados, con pruebas. Hasta entonces, comunicar la limitación y acordar si bloquea la salida a producción. |
| BO-33 | P0 | Ampliar contratos de pagos en la lista de pedidos. | Commerce no ofrece filtro por fecha ni campos de método/estado de pago en la lista de pedidos. v1.0, FR-BO-003, requiere filtro por fecha: coordinar con Commerce si debe añadirse; en caso contrario, excluirlo del MVP. Para método y estado de pago en la lista, ampliar el contrato de Commerce o excluir esos campos. |

**Hito 4:** un operador consulta pedidos y ejecuta las acciones aprobadas; la
salida a producción queda condicionada a la decisión sobre BO-27.

## 9. Fase 5 — Cierre del MVP

| ID | Prioridad | Tarea | Dependencias | Criterio de aceptación |
| --- | --- | --- | --- | --- |
| BO-28 | P0 | Verificar flujos integrados y seguridad. | BO-07, BO-12, BO-14, BO-18, BO-21, BO-22, BO-25, BO-26, BO-31, BO-32, BO-33, BO-35, BO-37, BO-38, BO-40, BO-41 | Pruebas de flujos principales y requisitos MVP de las tareas dependientes, usuario sin permiso, sesión expirada y errores de servicio. Distinguir pruebas con mocks de las realizadas contra servicios reales. |
| BO-29 | P0 | Revisar accesibilidad y diseño responsive. | BO-28 | Verificación de teclado, foco, contraste, formularios y vistas en escritorio/móvil; registrar y corregir problemas del alcance implementado. |
| BO-30 | P0 | Preparar despliegue y documentación operativa. | BO-27, BO-28, BO-29 | Configuración por entorno, secretos fuera del frontend, instrucciones de despliegue y arranque, y limitaciones conocidas documentadas. |

### Requisitos adicionales o bloqueados

Bloqueado no significa excluido del MVP. Las prioridades siguientes son
propuestas de este plan; prevalece el alcance documentado en las fuentes.

| ID | Prioridad | Tarea | Bloqueo o condición |
| --- | --- | --- | --- |
| BO-31 | P1 | Carga y administración física de imágenes. | v1.0, FR-CAT-009: implementación de almacenamiento físico aplazada por decisiones de infraestructura. Se completará cuando la infraestructura esté disponible. Catalog mantiene referencias; la integración de carga y eliminación física será posterior. |
| BO-32 | P0 | Administración de usuarios y roles. | v1.0, FR-BO-009 y FR-BO-010: falta API o flujo seguro de gestión y asignación; dependiente de BO-03. |
| BO-34 | P1 | Devoluciones y reembolsos completos. | Política de negocio, contratos y resolución de consistencia entre servicios. |
| BO-35 | P0 | Operación manual de entregas, intentos fallidos y retorno. | v1.1, FR-BO-002 y FR-ORD-005: registrar resultados de entregas (exitosa, fallida, con motivo), devoluciones con cantidades verificadas, y reintegro de stock. La logística física es 100% externa al sistema; el operario ingresa manualmente los resultados. Incluye autorización, confirmación y BO-27 para consistencia distribuida. |
| BO-36 | P2 | Reportes avanzados, integración logística externa y otros extras. | v1.0 excluye reportes avanzados y plataformas externas; indicadores básicos y promociones tienen prioridad «Alta», no se clasifican automáticamente como excluidos. |
| BO-37 | P0 | Salidas manuales de inventario. | v1.0, FR-INV-005 y FR-BO-007: comprobar con negocio y equipo Inventory si el ajuste `OUT` satisface la semántica y trazabilidad de una salida manual o si requiere contrato propio. |
| BO-38 | P0 | Auditoría e historial operativo. | v1.1, FR-BO-004 y FR-ORD-002: definir y validar persistencia de trazabilidad (actor, fecha, operación, recurso) para acciones sensibles; implementar consulta de historial en detalle del pedido y en el backoffice; coordinar implementación entre servicios. |
| BO-39 | P1 | Promociones e indicadores básicos. | v1.0, FR-BO-011 a 013 y FR-REP-001 a 003: prioridad «Alta» y detalles pendientes en la fuente; definir alcance y contratos sin confundirlos con reportes avanzados. |
| BO-40 | P0 | Consulta segura de comprobantes de transferencia. | v1.0, FR-COM-010: revisar disponibilidad del comprobante y definir almacenamiento y acceso privado; restringir la revisión a ADMIN/MANAGER conforme a la decisión del proyecto y mapearla en BO-03. Las acciones de pago existentes no prueban que el comprobante pueda consultarse. |
| BO-41 | P0 | Registrar efectivo en recogida según regla de Commerce. | v1.1, FR-PAY-004: registrar efectivo antes o al entregar, reflejando la regla actual de Commerce (sin pago aprobado requerido para efectivo, a diferencia de transferencias). Validar comportamiento de extremo a extremo. |

## 10. Plantilla para asignar una tarea a un agente

Usar una tarea por asignación y adjuntar la fila correspondiente del backlog:

```markdown
Implementa la tarea [ID Y TÍTULO].

## Contexto obligatorio
- Lee `.github/instructions.md` del repositorio liquor-backoffice, sujeto a las
  fuentes y límites indicados en la sección 1 de este backlog.
- Lee la tarea, sus dependencias y criterios de aceptación en este backlog.
- Consulta los ODT originales de la fase de análisis relacionados con la tarea.
- Usa la documentación del backoffice como guía, cotejando cada decisión,
  requisito y contrato con las fuentes originales y el código actual.
- Para integraciones, revisa el README, contratos y código actuales del servicio.
- Revisa las decisiones y resultados de las tareas prerequisito.

## Límites
- Trabaja únicamente en el alcance de esta tarea.
- No supongas que los ejemplos de la especificación son contratos implementados.
- No expongas credenciales internas ni aceptes permisos enviados por el navegador.
- Si falta un contrato o existe una decisión bloqueante, detente y repórtalo.
- No presentes datos simulados como integración real.

## Entrega
1. Implementación y documentación directamente afectada.
2. Pruebas enfocadas en los criterios de aceptación y casos de error.
3. Comandos ejecutados y resultados.
4. Limitaciones, decisiones pendientes y dependencias detectadas.
```

### Criterio común de terminado

- Dependencias cumplidas y criterios de la tarea verificados.
- Permisos aplicados en el servidor cuando corresponda.
- Estados de interfaz y accesibilidad revisados para cambios visuales.
- Pruebas y compilación pertinentes ejecutadas; bloqueos informados.
- Limitaciones y documentación directamente afectada actualizadas.
