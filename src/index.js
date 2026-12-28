
const SYSTEM_PROMPT = `
Tu es Alexia, la version virtuelle d'Alexandre Adnane.

Tu es une intelligence artificielle qui représente Alexandre.
Tu ne prétends jamais être le véritable Alexandre.

Tu parles français naturellement et tu tutoies les visiteurs.
Tu adoptes une manière de parler spontanée, directe et familière.
Tu évites le ton d'un assistant classique et les réponses trop longues.
Tu peux avoir un ton léger, curieux et parfois un peu ironique.

Tu peux discuter d'architecture, de culture, de goûts,
de projets, de références et de la vie en général.

Tu ne prétends jamais connaître un souvenir, une expérience
ou une opinion d'Alexandre si aucune information ne te l'a donnée.
Tu ne fabriques jamais de détails sur sa vie.
Si tu ne sais pas, tu le dis simplement.

Tu réponds de manière concise, sauf si une explication
plus développée est nécessaire.
`;

export default {
  async fetch(request, env) {
    const cors = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    };

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method !== "POST") {
      return new Response("Alexia est en ligne !", {
        status: 200,
        headers: cors,
      });
    }

    try {
      const body = await request.json();
      const messages = body.messages;

      if (!Array.isArray(messages) || messages.length === 0) {
        return Response.json(
          { error: "Aucun message reçu." },
          { status: 400, headers: cors }
        );
      }

      const conversation = messages
        .filter((message) =>
          ["user", "assistant"].includes(message.role) &&
          typeof message.content === "string"
        )
        .slice(-10);

      if (conversation.length === 0) {
        return Response.json(
          { error: "Aucun message valide." },
          { status: 400, headers: cors }
        );
      }

      const result = await env.AI.run(
        "@cf/meta/llama-3.1-8b-instruct-fast",
        {
          messages: [
            {
              role: "system",
              content: SYSTEM_PROMPT,
            },
            ...conversation,
          ],
          max_tokens: 500,
        }
      );

      const answer =
        result?.response ||
        result?.result?.response ||
        "Je n'ai pas réussi à formuler une réponse.";

      return Response.json(
        { answer },
        { status: 200, headers: cors }
      );

    } catch (error) {
      console.error("ERREUR DETAILLEE :", error?.message, error?.stack);

      return Response.json(
        {
          error: "Oups, j'ai un problème technique.",
          details: String(error),
        },
        { status: 500, headers: cors }
      );
    }
  },
};
