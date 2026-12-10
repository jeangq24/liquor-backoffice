# Inicio local — Backoffice

Este repositorio aún no contiene aplicación frontend, `package.json` ni BFF.
Por tanto, no hay comandos de instalación, login o arranque del backoffice
que se puedan ejecutar o considerar verificados. El desarrollo permanece local;
la integración con Supabase está pendiente.

## Antes de implementar

1. Lee el [README](./README.md) y las fuentes originales de análisis.
2. Revisa las tareas BO-01 a BO-04 del
   [backlog](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md):
   alcance, identidad, permisos, BFF y decisiones visuales.
3. Consulta los contratos y configuración local de
   [Catalog](../../liquor-catalog/README.md),
   [Inventory](../../liquor-inventory/README.md) y
   [Commerce](../../liquor-commerce-service/README.md).
   No expongas sus credenciales internas en el navegador.
4. Verifica qué dependencias y base PostgreSQL local requiere cada servicio.
   Sigue sus instrucciones sin ejecutar migraciones sobre una base de usuario
   o compartida sin autorización.
5. Inicializa el frontend y el componente de confianza solo después de acordar
   sus decisiones y configuración. Documenta entonces los comandos realmente
   disponibles y los resultados de su comprobación.

## Restricciones

Las URLs, variables públicas de frontend, credenciales de Supabase y usuarios
de prueba del backoffice no están definidos aquí. No se debe instalar una
dependencia ni copiar un archivo de entorno inexistente siguiendo instrucciones
ficticias. Consulta [seguridad](./especificacion-tecnica-de-implementacion-parte-3.md)
y [contratos](./guia-integracion-microservicios.md) antes de conectar servicios.
