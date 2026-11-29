import {
  ActionGetResponse,
  ActionPostRequest,
  ActionPostResponse,
  ACTIONS_CORS_HEADERS,
  createPostResponse,
} from "@solana/actions";
import {
  Connection,
  PublicKey,
  Transaction,
  SystemProgram,
} from "@solana/web3.js";

const RPC_URL = "https://api.devnet.solana.com";

export async function GET(request: Request) {
  const payload: ActionGetResponse = {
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
    headers: ACTIONS_CORS_HEADERS,
  });
}

export async function POST(request: Request) {
  try {
    const body: ActionPostRequest = await request.json();
    const url = new URL(request.url);
    const ordenPubkey = url.searchParams.get("orden");

    if (!ordenPubkey) {
      return new Response(JSON.stringify({ error: "Falta dirección de la orden" }), {
        status: 400,
        headers: ACTIONS_CORS_HEADERS,
      });
    }

    const account = new PublicKey(body.account);
    const orden = new PublicKey(ordenPubkey);
    const connection = new Connection(RPC_URL);

    const transaction = new Transaction();
    transaction.feePayer = account;
    transaction.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;

    transaction.add(
      SystemProgram.transfer({
        fromPubkey: account,
        toPubkey: orden,
        lamports: 0,
      })
    );

    const payload: ActionPostResponse = await createPostResponse({
      fields: {
        transaction,
        message: "Pagar orden de escrow",
      },
    });

    return new Response(JSON.stringify(payload), {
      headers: ACTIONS_CORS_HEADERS,
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 400,
      headers: ACTIONS_CORS_HEADERS,
    });
  }
}

export async function OPTIONS() {
  return new Response(null, { headers: ACTIONS_CORS_HEADERS });
}
