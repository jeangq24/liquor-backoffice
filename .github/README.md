# Guía de implementación — Backoffice LicoresYaaa

**Estado:** guía revisada contra las fuentes citadas; queda aprobada únicamente
la decisión sobre el conjunto de roles. Persisten decisiones y capacidades
pendientes; no implica aprobación de la matriz de permisos ni pruebas ejecutadas.
**Corte de la revisión:** 30 de noviembre de 2026.

El backoffice será la aplicación de operación administrativa. El repositorio
actual todavía no contiene frontend, `package.json` ni BFF implementado.
Los tres servicios existentes utilizan PostgreSQL local; la integración con
Supabase permanece pendiente.

## Fuentes y precedencia

1. Requisitos: [ERF v1.0](../../Fase%20analisis/Requerimientos%20funcionales%20MVP%20v1.0.odt),
   [actualización v1.1](../../Fase%20analisis/Requerimientos%20funcionales%20MVP%20v1.1.odt)
   y [política de roles original](../../Fase%20analisis/Politica%20de%20roles%20y%20permisos.odt).
   La política indica que es una propuesta; está aprobado únicamente el
   conjunto `ADMIN`, `MANAGER` y `OPERATOR`. Cuando las fuentes difieren,
   registrar y resolver la diferencia, no inventar una decisión.
2. Arquitectura prevista: [Distribución técnica](../../Fase%20analisis/Distribucion%20tecnica.odt).
3. Implementación real: código y README de
   [Catalog](../../liquor-catalog/README.md),
   [Inventory](../../liquor-inventory/README.md) y
   [Commerce](../../liquor-commerce-service/README.md).
4. Plan de trabajo propuesto: [backlog revisado](../../Fase%20analisis/Backlog%20de%20implementacion%20liquor-backoffice.md).
   Este plan y la presente guía no cambian ni aprueban requisitos.

La ERF v1.1 actualiza el ciclo comercial de v1.0; algunos identificadores se
reutilizan para requerimientos distintos. Toda referencia indica su versión.

## Navegación

| Documento | Contenido |
| --- | --- |
| [Parte 1](./especificacion-tecnica-de-implementacion-parte-1.md) | Alcance, arquitectura, entorno y decisiones pendientes |
| [Parte 2](./especificacion-tecnica-de-implementacion-parte-2.md) | Módulos y brechas por funcionalidad |
| [Parte 3](./especificacion-tecnica-de-implementacion-parte-3.md) | Seguridad, autenticación y autorización |
| [Parte 4A](./especificacion-tecnica-de-implementacion-parte-4a.md) | Checkout, pedidos, pagos y cancelaciones |
| [Parte 4B](./especificacion-tecnica-de-implementacion-parte-4b.md) | Entrega manual, inventario y consistencia |
| [Parte 5](./especificacion-tecnica-de-implementacion-parte-5.md) | Pruebas y orden de implementación propuesto |
| [Integración](./guia-integracion-microservicios.md) | Rutas y contratos existentes |
| [Roles](./politica-roles-permisos.md) | Roles aprobados, matriz propuesta y decisión de transferencias |
| [Inicio local](./QUICKSTART.md) | Lo que puede comprobarse antes de crear el frontend |

## Puntos críticos

- El conjunto aprobado contiene únicamente `ADMIN`, `MANAGER` y `OPERATOR`.
  La matriz propuesta aún debe validarse y mapearse a los permisos técnicos;
  la decisión para este proyecto reserva revisión/aprobación/rechazo de
  transferencias a ADMIN y MANAGER, nunca a OPERATOR. La ERF v1.1 contiene una
  atribución distinta, resuelta para la implementación.
- Las rutas administrativas actuales requieren una credencial interna y
  contexto confiable: **no se deben exponer al navegador**. La ubicación y
  diseño del BFF, necesario para usar esos contratos, están pendientes.
- Las capacidades operativas de los servicios no equivalen a un MVP terminado:
  existen brechas en identidad, imágenes, pedidos, entrega y auditoría.
- Los ejemplos y endpoints antiguos no son contratos. Antes de programar,
  verifica el código y Swagger de la versión efectivamente desplegada.
