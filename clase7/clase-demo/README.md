# Clase-demo — Tickets V2 (sin overbooking)

Copia de `clase7` con tickets. El cupo se cierra con:

- campo `Event.reserved`
- `findOneAndUpdate` + `$inc` (`reserveSeats` / `releaseSeats`)

**Sin aggregate / `$merge`.**

## Arranque

```bash
cd clase-demo
npm install
npm start
```

`http://localhost:8081` — DB `eventos_tickets_v2`.

## Test de race

```bash
npm run test:race
```

Esperado: **2 × 201**, **2 × 400**, exactamente **2** tickets `confirmed`.
