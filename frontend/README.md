# CartaCoin – Cashback (Taller 2)

## Qué es

CartaCoin es un token SPL Token-2022 usado como cashback en el escrow. Se emite con las extensiones **MetadataPointer** y **PermanentDelegate**. El 5 % del total de una orden se puede entregar en CartaCoin al comprador.

## Direcciones

| Concepto | Dirección |
|----------|----------|
| Mint | `GL46rcJHo25NujJxEWg6A7NRwxYqXFGTGaNx8VcMhdNV` |
| Permanent Delegate | `48c76qcJyjDu9K2cXg37EViQNzAQRLkTd9Zhhwv4TetQ` |
| Decimales | 2 |
| Suministro inicial | 1,000,000 CARTA |

- [Mint en Explorer](https://explorer.solana.com/address/GL46rcJHo25NujJxEWg6A7NRwxYqXFGTGaNx8VcMhdNV?cluster=devnet)

## Cómo se creó

El mint se creó una sola vez con el script `crear-cartacoin.ts` (no hay interfaz de creación en la web). El permanent delegate queda como autoridad que puede transferir tokens sin la firma del propietario de la ATA.

## Cómo se entrega el cashback

El cashback no se incluye automáticamente en el pago del comprador (porque el permanent delegate debe firmar). En su lugar:

1. El comprador paga la orden normalmente.
2. El operador de la plataforma (wallet `48c76...`) entra al detalle de la orden y presiona **Enviar cashback**.
3. Esa transacción crea la ATA del comprador (si no existe) y transfiere el 5 % desde la reserva.

### Evidencia

- Transacción de cashback: [Explorer](https://explorer.solana.com/tx/WBUoWp5qcdnYXuJCWFqWC8c6iHDdxXn884fvDz9VmgPRtznKJZT9LS76picG9rtXH7frAwDh6n3kEBryTkQujKV?cluster=devnet)
- Holdings del comprador de prueba: [6aUL6Yv…](https://explorer.solana.com/address/6aUL6YvZeHZwwLbyKjfWczkUhbewxxb1zwGqcssHpRcg/tokens?cluster=devnet)

## Consulta de saldo

En la página **Mi Perfil** se muestra el saldo de CartaCoin de la wallet conectada. También se puede consultar en Explorer.

## Autoridades y validaciones

| Autoridad | Qué puede hacer |
|-----------|------------------|
| Mint authority | Crear el mint y mintear el suministro inicial de CartaCoin |
| Permanent Delegate | Transferir CartaCoin a cualquier wallet sin la firma del dueño de la ATA |
| Comprador | Recibir el cashback; no puede mintear ni transferir desde la reserva |

La red valida que el permanent delegate firme la transferencia. La aplicación solo muestra el botón cuando la wallet conectada es el permanent delegate.

## Limitantes

Dado que el demo contempla que hay múltiples vendedores y compradores, se determinó que la wallet `48c76...` es la única que puede brindar el cashback dada la complejidad técnica en torno a ventas descentralizadas. Por la misma situación, el otorgamiento de cashback se hace en dos partes:

- Primera: La wallet compradora liquida y valida por completa la orden.
- Segunda: La wallet `48c76...`, para las ordenes completadas, otorga cashback/token al presionar un botón que solo aparece en las ordenes si la wallet conectada es `48c76...` y si su estatus está como completado.

Esto se realizó de este modo ya que ambas wallets, compradora y vendedora (`48c76...`) tendrían que firmar al mismo tiempo.

## Archivos relevantes

- `src/cashback.ts` – creación del mint y construcción de instrucciones de transferencia
- `crear-cartacoin.ts` – script de una sola ejecución
- `src/chain.ts` – constantes del mint y del delegate
- `src/main.tsx` – botón “Enviar cashback” y visualización de saldo

---

# Reconocimientos con Metaplex Core (Taller 3)

## Naturaleza de la plataforma y decisiones de diseño

Card Escrow es un marketplace de compraventa de cartas TCG con **múltiples vendedores y compradores**. A diferencia del taller guiado (que asume un único vendedor), aquí cualquier wallet puede publicar ofertas y comprar.

Por esa razón se tomaron las siguientes decisiones para los reconocimientos (NFTs de hito):

- **Autoridad de emisión única**: Solo una wallet de la plataforma puede emitir los NFTs de reconocimiento. Esto evita que cada vendedor tenga que ser collection authority.
- **Emisión manual**: El botón “Emitir reconocimiento” solo aparece cuando la wallet conectada es la autoridad de la colección y el comprador ya alcanzó el hito (1, 3 o 5 órdenes completadas).
- **PermanentFreezeDelegate**: Los NFTs se emiten congelados y no transferibles. Representan un logro personal del comprador, no un activo comercializable.
- **Detección por nombre**: Se verifica si ya existe un Asset con el nombre `Reconocimiento Hito X` para evitar duplicados.

## Direcciones

| Concepto | Dirección |
|----------|----------|
| Colección | `En7e82HvDzSpnt8PDG3XTrknHwCvUfN6ZNJTET2rEVod` |
| Autoridad de la colección | `FmdqPdGGkUYRbmmjJg1g6g8qf27YjrQFLFBEBF8zTM3B` |
| Asset Hito 5 (ejemplo) | `Ejja4i1AMf1K64WwNLHVRwGiAnur8YJofeFBc7MK1S5C` |

- [Colección en Explorer](https://explorer.solana.com/address/En7e82HvDzSpnt8PDG3XTrknHwCvUfN6ZNJTET2rEVod?cluster=devnet)
- [Asset Hito 5 en Explorer](https://explorer.solana.com/address/Ejja4i1AMf1K64WwNLHVRwGiAnur8YJofeFBc7MK1S5C?cluster=devnet)

## Cómo se emite un reconocimiento

1. La wallet de autoridad (`FmdqPd...`) se conecta.
2. En **Mis Órdenes** ve el listado de órdenes completadas de todos los usuarios (vista admin).
3. Entra al detalle de una orden cuyo comprador ya alcanzó un hito.
4. Presiona **Emitir reconocimiento (Hito X)**.
5. Se crea un Asset de Metaplex Core con nombre `Reconocimiento Hito X`, URI placeholder y plugin PermanentFreezeDelegate (congelado).

## Por qué la emisión es asíncrona (no en la misma transacción que la venta)

En el taller guiado la emisión se hace en la misma transacción que la venta porque hay un solo vendedor. En Card Escrow hay muchos vendedores y compradores. Si intentáramos emitir el NFT en la misma transacción que el pago, la wallet de autoridad de la colección tendría que firmar al mismo tiempo que el comprador. Eso complica mucho el flujo y no escala bien cuando hay muchos usuarios. Por eso la emisión se hace después, de forma manual, cuando la autoridad revisa las órdenes completadas.

## Explicación sencilla de lo que guarda Core y quién controla el NFT

- El programa de escrow (el de las órdenes) **no verifica nada** de los NFTs. Solo se encarga de las órdenes y el SOL.
- Metaplex Core guarda el nombre del NFT y el plugin de congelamiento dentro del Asset.
- La wallet de autoridad (`FmdqPd...`) es quien puede crear los NFTs y quien tiene el poder de congelarlos (para que no se puedan transferir).
- El comprador es el dueño del NFT, pero no puede moverlo porque está congelado.

## Caso donde no corresponde emitir

Si el comprador aún no alcanzó el hito (por ejemplo, solo tiene 2 órdenes completadas), el botón de emisión **no aparece**. Tampoco se puede emitir dos veces el mismo hito porque la aplicación verifica si ya existe un Asset con ese nombre antes de mostrar el botón.

## Evidencia

- Asset de Hito 5: [Explorer](https://explorer.solana.com/address/Ejja4i1AMf1K64WwNLHVRwGiAnur8YJofeFBc7MK1S5C?cluster=devnet)
- La colección y los assets emitidos quedan registrados en Devnet.

## Archivos relevantes

- `src/reconocimientos.ts` – construcción de la instrucción de creación del Asset
- `src/main.tsx` – lógica de detección de hitos, botón de emisión y vista admin
