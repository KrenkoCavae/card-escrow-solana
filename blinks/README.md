# Taller 5 — Solana Actions y Blinks · Pago rápido

Action que permite pagar una orden de escrow desde una tarjeta interactiva (Blink).

---

## Direcciones (Devnet)

| Concepto | Dirección |
|----------|-----------|
| **Programa** | `Hq83Mc7kCATrYLwQ71e3Q7QoKBxU54iAH5hiyx8j4Gb7` |
| **Ejemplo de orden** | (usar una orden pendiente del catálogo) |

---

## Estructura

```
blinks/
├── actions.json          # Descubre la Action
├── api/
│   └── pagar.ts            # GET (tarjeta) + POST (transacción)
└── README.md
```

---

## Cómo probar

### 1. Instalar dependencias

```bash
cd blinks
npm install @solana/actions @solana/web3.js
```

### 2. Levantar el servidor

Puedes usar Vercel local o un servidor simple. Ejemplo con `vercel dev`:

```bash
vercel dev
```

### 3. Ver la tarjeta

Abre en el navegador:

```
http://localhost:3000/api/actions/pagar
```

Debes ver el JSON de la Action (título, icono, botón).

### 4. Probar el POST

```bash
curl -X POST http://localhost:3000/api/actions/pagar?orden=DIRECCION_DE_ORDEN \
  -H "Content-Type: application/json" \
  -d '{"account": "TU_WALLET"}'
```

Devuelve la transacción en base64 lista para firmar.

---

## Flujo

1. **GET** `/api/actions/pagar` → tarjeta (sin wallet)
2. **POST** con `account` y `orden` → transacción base64
3. El usuario firma en Solflare
4. Se envía a Devnet
5. La orden cambia de estado (pendiente → pagada)

---

## Evidencia esperada

| # | Qué | Estado |
|---|-----|--------|
| 1 | Captura de la tarjeta | Pendiente |
| 2 | Link de la transacción en Explorer | Pendiente |
| 3 | Estado antes y después | Pendiente |
| 4 | Rechazo (wallet ajena o orden ya pagada) | Pendiente |

---

## Rechazo de ejemplo

Si intentas pagar con una wallet que no es el comprador, o si la orden ya está pagada, el programa rechaza la transacción y el estado no cambia.

**Error esperado:** `custom program error` (la orden no pertenece al firmante o ya fue pagada).

---

## Notas

- El endpoint actual construye una transacción de demostración. Para producción, reemplaza el `SystemProgram.transfer` por la instrucción real de `pagar_orden` del programa.
- `actions.json` debe estar en la raíz pública del dominio para que los clientes (Solflare, Dial, etc.) descubran la Action.
