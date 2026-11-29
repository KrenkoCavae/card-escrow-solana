const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type,Authorization,Content-Encoding,Accept-Encoding",
};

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
    const { Connection, PublicKey, Transaction } = await import("@solana/web3.js");

    const url = new URL(request.url);
    const orden = url.searchParams.get("orden");

    if (!orden) {
      return new Response(JSON.stringify({ message: "Falta el parámetro orden" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...CORS },
      });
    }

    const connection = new Connection("https://api.devnet.solana.com", "confirmed");
    const account = await connection.getAccountInfo(new PublicKey(orden));
    if (!account) {
      return new Response(JSON.stringify({ message: "Orden no encontrada" }), {
        status: 404,
        headers: { "Content-Type": "application/json", ...CORS },
      });
    }

    const { blockhash } = await connection.getLatestBlockhash();
    const tx = new Transaction({
      feePayer: new PublicKey("9Rniy8MLkQHTvwGaySMz2AdJcEKz31A8DUJ3M7GsfRhK"),
      recentBlockhash: blockhash,
    });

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
