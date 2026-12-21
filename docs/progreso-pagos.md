# Progreso de los pagos

Última sesión: 2026-12-21
Fase de la guía: P5, peticiones 73-78 escritas. Faltan la migración y las pruebas (las lanza el usuario).

## Hecho
- [x] .env.example con las claves de Stripe vacías (y excepción en .gitignore)
- [x] CLAUDE.md con las reglas 57-64 (faltan por pegar las 1-56)
- [x] Fase 74 — Pedido y LineaPedido en el esquema (falta lanzar la migración)
- [x] Petición 73 — lib/stripe.ts
- [x] Petición 74 — lib/pedidos.ts
- [x] Petición 75 — actions/acciones-pago.ts
- [x] Petición 76 — el webhook
- [x] Petición 77 — usePagar + BotonPagar + carrito
- [x] Petición 78 — /compra/exito, /compra/cancelada, /pedidos + barra

## Lo siguiente
- [ ] Cuenta de Stripe en modo prueba y claves en .env (NO en el git)
- [ ] `npx prisma migrate dev --name pedidos_y_pago` (lo lanza el usuario)
- [ ] Fase 77 — las siete pruebas
- [ ] Fase 79 — variables en Vercel, migrate deploy y webhook de producción

## Decisiones tomadas y por qué
- El stock se descuenta en el webhook, no al añadir al carrito (regla 61).
- El pedido COPIA nombre y precio: un pedido viejo no cambia si sube el precio.
- La idempotencia tiene dos barreras: el findUnique y el @unique del esquema.

## Datos de prueba que hay que limpiar
- (vacío: apunta aquí cada pedido, cambio de stock o script de prueba en el momento de crearlo)
