# Tarea 4 — Reconocimientos con cNFT (Bubblegum V2)

Emisión de reconocimientos como **cNFT** usando **Bubblegum V2** para compradores que alcanzan hitos de compras completadas (1, 3 y 5).

---

## Direcciones (Devnet)

| Concepto | Dirección |
|----------|-----------|
| **Merkle Tree** | `1g5erDyFxAsBjm8yVyVHJ1TprRUFiTisGQH6aUQfSuG` |
| **Autoridad de emisión** | `FmdqPdGGkUYRbmmjJg1g6g8qf27YjrQFLFBEBF8zTM3B` |
| **Programa Bubblegum** | `BGUMAp9Gq7iTEuizy4pqaxsTyUCBK68MDfK752saRPUY` |
| **Comprador de ejemplo** | `E4Lyba7nVCW3fDKYVf9UvWgX5QcBC4A1D8zqkvXAxo2z` |

---

## Cómo ejecutar

```bash
cd frontend
npm install
npm run dev
```

Conecta la wallet de autoridad (`FmdqPdG...`) y entra a una orden completada del comprador. Si cumple el hito y no tiene el cNFT, aparece el botón verde. Si ya lo tiene, aparece un botón gris: **"Cuenta con cNFT Hito X"**.

---

## Variables de entorno

No se requieren variables adicionales. El RPC de Helius está configurado en `src/cnfts.ts`.

---

## Evidencia de emisión

### Transacción de minteo

**Firma:**
```
3tnHx5xsTdh6tVntkNurGcsZLaqFxc12yYUSvThR1iQbKdii2RTK73ipyqLFawjfZUbPRy1NADjj3nJgFtkUjdcf
```

**Explorer:**
https://solscan.io/tx/3tnHx5xsTdh6tVntkNurGcsZLaqFxc12yYUSvThR1iQbKdii2RTK73ipyqLFawjfZUbPRy1NADjj3nJgFtkUjdcf?cluster=devnet

### Program logs (extracto)

```
Program BGUMAp9Gq7iTEuizy4pqaxsTyUCBK68MDfK752saRPUY invoke [1]
Program log: Instruction: MintV1
Program log: Leaf asset ID: 9L7JLXo92wRtk22QmoGXSWeRFrGeurRxvhX3RpwMfdp
...
Program BGUMAp9Gq7iTEuizy4pqaxsTyUCBK68MDfK752saRPUY consumed 41886 of 200000 compute units
Program BGUMAp9Gq7iTEuizy4pqaxsTyUCBK68MDfK752saRPUY success
```

### Leaf asset ID (cNFT)

```
9L7JLXo92wRtk22QmoGXSWeRFrGeurRxvhX3RpwMfdp
```

Este es el identificador de la hoja dentro del árbol de Merkle.

---

## Consulta DAS

Para verificar que el cNFT existe y pertenece al comprador, se puede consultar con:

```bash
curl -X POST https://devnet.helius-rpc.com/?api-key=TU_API_KEY \
  -H "Content-Type: application/json" \
  -d '{
    "jsonrpc": "2.0",
    "id": "1",
    "method": "getAssetsByOwner",
    "params": { "ownerAddress": "E4Lyba7nVCW3fDKYVf9UvWgX5QcBC4A1D8zqkvXAxo2z" }
  }'
```

El resultado debe incluir un asset con `name: "Reconocimiento Hito 1"`.

---

## Costos

| Concepto | Valor |
|----------|-------|
| Compute units | 41,886 |
| Fee aproximado | ~0.000005 SOL |

El costo del árbol de Merkle se paga una sola vez y se amortiza entre todas las emisiones. Cada cNFT adicional solo paga el fee de la instrucción `MintV1`.

---

## Caso sin emisión

Si el comprador no ha alcanzado el hito (menos de 1, 3 o 5 compras completadas), el botón no aparece. La verificación se hace en el frontend antes de permitir la emisión.

Si el comprador ya tiene el cNFT del hito, el botón se muestra en gris con el texto **"Cuenta con cNFT Hito X"** y queda deshabilitado.

---

## Diferencias con Metaplex Core

| Aspecto | Core (Tarea 3) | Bubblegum V2 (Tarea 4) |
|---------|----------------|------------------------|
| Representación | Una cuenta por NFT | Una hoja en el árbol |
| Firmantes | Negocio + keypair del asset | Solo el negocio |
| Identificación | Atributos | Nombre del cNFT |
| Consulta | Lectura directa | DAS API |
| Costo | Por asset | Amortizado en el árbol |

---

## Archivos relevantes

- `src/cnfts.ts` — Lógica de emisión y verificación DAS
- `src/main.tsx` — Botón de emisión en el detalle de orden
