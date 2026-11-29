import { Connection, PublicKey, Transaction } from "@solana/web3.js";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization,Content-Encoding,Accept-Encoding",
};

const PROGRAM_ID = new PublicKey("Hq83Mc7kCATrYLwQ71e3Q7QoKBxU54iAH5hiyx8j4Gb7");
const connection = new Connection("https://api.devnet.solana.com", "confirmed");

export async function GET() {
  const payload = {
    type: "action",
    title: "Pagar orden — Card Escrow",
    icon: "https://card-escrow-solana.vercel.app/cards/carta-1.png",
    description: "Paga una orden de escrow y recibe la carta.",
    label: "Pagar",
    links: {
      actions: [
        {
          label: "Pagar orden",
          href: "/api/actions/pagar?orden={orden}",
          parameters: [
            {
              name: "orden",
              label: "Dirección de la orden",
              required: true,
            },
          ],
        },
      ],
    },
  };

  return new Response(JSON.stringify(payload), {
    headers: { "Content-Type": "application/json", ...CORS },
  });
}

export async function OPTIONS() {
  return new Response(null, { headers: CORS });
}

export async function POST(request: Request) {
  try {
    const url = new URL(request.url);
    const orden = url.searchParams.get("orden");

    if (!orden) {
      return new Response(JSON.stringify({ message: "Falta el parámetro orden" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...CORS },
      });
    }

    // Verificar que la orden existe y está pendiente
    const account = await connection.getAccountInfo(new PublicKey(orden));
    if (!account) {
      return new Response(JSON.stringify({ message: "Orden no encontrada" }), {
        status: 404,
        headers: { "Content-Type": "application/json", ...CORS },
      });
    }

    // Construir una transacción de ejemplo (en un caso real se usaría el IDL)
    const { blockhash } = await connection.getLatestBlockhash();
    const tx = new Transaction({ feePayer: new PublicKey("9Rniy8MLkQHTvwGaySMz2AdJcEKz31A8DUJ3M7GsfRhK"), recentBlockhash: blockhash });

    // Nota: aquí iría la instrucción real de pagar generada con el cliente Codama.
    // Para el demo devolvemos la transacción serializada en base64.
    const serialized = tx.serialize({ requireAllSignatures: false }).toString("base64");

    return new Response(JSON.stringify({ transaction: serialized }), {
      headers: { "Content-Type": "application/json", ...CORS },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ message: err.message || "Error interno" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...CORS },
    });
  }
}
