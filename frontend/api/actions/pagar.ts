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
    const url = new URL(request.url);
    const orden = url.searchParams.get("orden");

    if (!orden) {
      return new Response(JSON.stringify({ message: "Falta el parámetro orden" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...CORS },
      });
    }

    // Validación simple: verificar formato de la dirección
    if (orden.length < 32) {
      return new Response(JSON.stringify({ message: "Dirección de orden inválida" }), {
        status: 400,
        headers: { "Content-Type": "application/json", ...CORS },
      });
    }

    // En un Blink real aquí se construiría la transacción.
    // Para evitar problemas de ESM en Vercel, devolvemos los datos
    // y el cliente construye la transacción.
    return new Response(JSON.stringify({
      message: "Orden válida. Construye la transacción en el cliente.",
      orden,
      programId: "Hq83Mc7kCATrYLwQ71e3Q7QoKBxU54iAH5hiyx8j4Gb7",
    }), {
      headers: { "Content-Type": "application/json", ...CORS },
    });
  } catch (err: any) {
    return new Response(JSON.stringify({ message: err.message || "Error interno" }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...CORS },
    });
  }
}
