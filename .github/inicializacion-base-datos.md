# Inicialización y configuración de base de datos

**Fecha:** 9 de diciembre de 2026  
**Decisión:** Ubicaciones se crean manualmente mediante SQL.

## Contexto

Inventory requiere que todas las ubicaciones usadas en las operaciones de stock
existan previamente en su base de datos. No dispone de una API para crear
ubicaciones de forma dinámica. Esta es una tarea de gobernanza operativa de
alta gerencia y debe completarse antes de poner el sistema en funcionamiento.

Decisión registrada en:
- [Parte 2 — Inventario](./especificacion-tecnica-de-implementacion-parte-2.md)
- [Backlog de implementación — Decisión 5](./Backlog%20de%20implementacion%20liquor-backoffice.md)

## Plan de inicialización de ubicaciones

### 1. Identificar las ubicaciones operativas

Colaborar con alta gerencia y operaciones para listar todas las ubicaciones
físicas donde se almacenan o procesan productos:

- Almacenes principales
- Centros de distribución
- Sucursales o puntos de venta
- Bodegas de retorno
- Zonas de inspección, si aplica

Incluir para cada ubicación:

- **Nombre único** (ej: "ALMACEN_PRINCIPAL", "CENTRO_DISTRIBUCION_BOGOTA")
- **Descripción legible** (ej: "Almacén principal en Bogotá")
- **Ubicación geográfica o referencias** si es necesario para operaciones
- **Responsable o gerente de ubicación**
- **Horarios y políticas de acceso**, si es necesario

### 2. Script SQL de inicialización

Una vez aprobadas las ubicaciones, ejecutar un script SQL que las cree en la
base de datos de Inventory. El script debe:

- Respetar la estructura y validaciones del esquema de Inventory
- Usar transacciones para garantizar atomicidad (todo o nada)
- Incluir un rol de auditoría o actor del sistema para el registro
- Ser idempotente: permitir re-ejecutarse sin crear duplicados

Ejemplo de estructura esperada:

```sql
BEGIN TRANSACTION;

INSERT INTO locations (name, description, created_at, created_by)
VALUES 
  ('ALMACEN_PRINCIPAL', 'Almacén principal en Bogotá', NOW(), 'SYSTEM_INIT'),
  ('CENTRO_DIST_BOGOTA', 'Centro de distribución regional', NOW(), 'SYSTEM_INIT'),
  ('CENTRO_DIST_CALI', 'Centro de distribución suroccidente', NOW(), 'SYSTEM_INIT'),
  ('RETORNO_PRINCIPAL', 'Bodega de retorno y devoluciones', NOW(), 'SYSTEM_INIT')
ON CONFLICT (name) DO NOTHING;

COMMIT;
```

Consultar el README o esquema de Inventory para confirmar:
- Nombre exacto de la tabla
- Columnas obligatorias y sus tipos
- Restricciones de unicidad
- Campos de auditoría requeridos

### 3. Validación posterior

Después de ejecutar el script:

1. Verificar que las ubicaciones aparecen en Inventory mediante su API de consulta
2. Confirmar que los balances están inicializados (si aplica)
3. Realizar una entrada de prueba pequeña para validar que el flujo funciona

### 4. Documentación operativa

Mantener un registro de:

- Fecha de creación de cada ubicación
- Quién aprobó y ejecutó la inicialización
- Script SQL ejecutado (versionado en repositorio o documento de auditoría)
- Cambios posteriores a las ubicaciones (si se añaden o modifican)

## Próximos pasos

1. **Decisión de ubicaciones:** Coordinar con operaciones y alta gerencia
2. **Script de inicialización:** Crear basado en el esquema confirmado de Inventory
3. **Ejecución en desarrollo:** Probar antes de producción
4. **Validación:** Confirmar acceso y operaciones con ubicaciones nuevas
5. **Futuro:** Evaluar si una API de creación de ubicaciones es necesaria en
   versiones posteriores

## Futuro: API de creación de ubicaciones

Si en futuras versiones el negocio requiere que los usuarios creén ubicaciones
dinámicamente (ej: apertura de nuevas sucursales sin intervención técnica),
se deberá:

1. Especificar el requericimiento funcional en una nueva versión de ERF
2. Implementar la API en Inventory
3. Definir permisos: quién puede crear, editar o eliminar ubicaciones
4. Validar que la topología de BFF y autorización lo permita
5. Ajustar el flujo de operación de backoffice

Esto no forma parte del MVP actual.
