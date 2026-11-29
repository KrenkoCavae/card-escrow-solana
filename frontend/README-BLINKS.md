# Blinks y Actions — Card Escrow

## Endpoint

```
https://card-escrow-solana.vercel.app/api/actions/pagar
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

## Transacción exitosa

- **Orden:** `6q3ApX26pHYoyJYsH5JJjqsMNYHjwRA8j4NTpQNAcn1i`
- **Wallet:** `9Rniy8MLkQHTvwGaySMz2AdJcEKz31A8DUJ3M7GsfRhK`
- **Transacción:** https://explorer.solana.com/tx/4UB8CgNRFmRACN87NDSULqATRiVG1NjHDYiJ7BzNnawCzEcbkEiSSVvqzJstT7CXdhpUSjobL4FYXRmuKtLgNVN5?cluster=devnet

## Estado antes / después

- **Antes:** Pendiente de pago  
  https://explorer.solana.com/address/6q3ApX26pHYoyJYsH5JJjqsMNYHjwRA8j4NTpQNAcn1i?cluster=devnet
- **Después:** Pagada (estado 1)

## Rechazo

Al intentar pagar una orden ya pagada, el frontend **oculta el botón** de pago porque detecta que el estado ya no es "Pendiente de pago".  
Esto evita que se envíe una transacción que el programa rechazaría on-chain.

## Cómo compartir el Blink

Cualquier cliente que soporte Blinks (wallet, dial.to, etc.) puede consumir la URL del endpoint y mostrar la tarjeta de pago rápido.
