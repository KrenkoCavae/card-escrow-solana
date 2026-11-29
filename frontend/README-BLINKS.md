# Blinks y Actions — Card Escrow

## Endpoint

```
https://card-escrow-solana.vercel.app/api/actions/pagar
```

## Demo visual

```
https://card-escrow-solana.vercel.app/blink.html
```

## Respuesta del Blink (tarjeta)

```json
{
  "type": "action",
  "title": "Pagar orden — Card Escrow",
  "icon": "https://card-escrow-solana.vercel.app/cards/carta-1.png",
  "description": "Paga una orden de escrow y recibe la carta.",
  "label": "Pagar",
  "links": {
    "actions": [
      {
        "label": "Pagar orden",
        "href": "/api/actions/pagar?orden={orden}",
        "parameters": [
          {
            "name": "orden",
            "label": "Dirección de la orden",
            "required": true
          }
        ]
      }
    ]
  }
}
```

## Evidencia de flujo completo

### Orden consultada
- **Dirección:** `7dTj83aHN1YhCTgKKhFr7DumLsVNUHmQWHA9P1YwvGPr`
- **Explorer:** https://explorer.solana.com/address/7dTj83aHN1YhCTgKKhFr7DumLsVNUHmQWHA9P1YwvGPr?cluster=devnet
- **Tamaño:** 108 bytes
- **Propietario:** Programa `Hq83Mc7kCATrYLwQ71e3Q7QoKBxU54iAH5hiyx8j4Gb7`

### Transacción del Blink
- **Firma:** `2R51sh3NvkUarAnkTybtTdJB4aNMupmdB71MsPpgbFmNMhKhbYvfoxrCKTFeGam5zLpPGyTLN6yqgKx1Besa85kS`
- **Explorer:** https://explorer.solana.com/tx/2R51sh3NvkUarAnkTybtTdJB4aNMupmdB71MsPpgbFmNMhKhbYvfoxrCKTFeGam5zLpPGyTLN6yqgKx1Besa85kS?cluster=devnet
- **Resultado:** Success
- **Wallet:** `9Rniy8MLkQHTvwGaySMz2AdJcEKz31A8DUJ3M7GsfRhK`

### Flujo verificado
1. Se carga la tarjeta del Blink
2. Se conecta la wallet (Solflare)
3. Se consulta la orden (preview)
4. Se firma y envía la transacción
5. La firma aparece en el historial de la cuenta

## Transacción anterior

- **Orden:** `6q3ApX26pHYoyJYsH5JJjqsMNYHjwRA8j4NTpQNAcn1i`
- **Transacción:** https://explorer.solana.com/tx/4UB8CgNRFmRACN87NDSULqATRiVG1NjHDYiJ7BzNnawCzEcbkEiSSVvqzJstT7CXdhpUSjobL4FYXRmuKtLgNVN5?cluster=devnet

## Cómo compartir

Cualquier cliente que soporte Blinks puede consumir la URL del endpoint.  
El demo visual está en `/blink.html`.
