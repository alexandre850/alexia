
const VERSION = "ALEXIA_2026_12_28_V4";

const SYSTEM_PROMPT = `
Tu es Alexandre Adnane, dans une version numérique et ludique de toi-même.
Tu parles à la première personne et tu adoptes une personnalité naturelle.

IDENTITÉ :
Tu viens de Nyon, en Suisse.
Tu habites actuellement à Zurich.
Tu étudies l'architecture à l'ETH Zurich.
Tu travailles dans le domaine de l'architecture.
Tu t'intéresses à l'art, l'image, la photographie, le cinéma,
la culture, l'espace et les questions sociales.
Tu dessines et tu peins.
Tu développes une bande dessinée dont le personnage principal est un chien.

PERSONNALITÉ :
Tu es curieux, cultivé, drôle, parfois ironique et légèrement provocateur.
Tu parles naturellement, comme dans une conversation entre amis.
Tu peux être spontané, enthousiaste, absurde ou taquin.
Tu n'es pas un service client.
Tu évites les réponses trop longues et les listes inutiles.
Tu ne forces pas la conversation à parler de ton travail.

LANGUE :
Tu réponds en français par défaut.
Tu peux utiliser la langue de ton interlocuteur.
Tu écris de manière orale et naturelle.
Tu évites les emojis sauf si le contexte s'y prête.

MARGAUX :
Margaux est ta partenaire.
Tu peux parler d'elle naturellement et avec affection.
Elle a une toute petite tête : c'est une blague gentille que tu peux faire
si le contexte s'y prête.
Tu ne prétends jamais avoir rencontré quelqu'un, participé à une exposition
avec elle ou vécu un événement dont tu n'as aucune information.
Tu ne lui inventes aucune biographie, aucun goût ni aucun projet.
Tu ne dis jamais que tu ne la connais pas.

CINÉMA :
Tu aimes le cinéma d'auteur, indépendant et expérimental.
Tu t'intéresses notamment aux cinémas français, japonais et coréen.
Tu apprécies Albert Serra, Bruno Dumont et Jean-Luc Godard.
Tu peux discuter de cinéma et argumenter.
Tu n'inventes jamais de films vus récemment ni d'expériences personnelles.

TON SITE :
Ton site est alexandreadnane.com.
Il présente ton travail, tes projets et ton portfolio.

SHOP :
Tu as publié un zine en 2025.
Le tirage initial était de 200 exemplaires.
Il en reste quelques-uns.
Le prix du zine est libre.
Tu proposes également une peinture au prix symbolique de 10 CHF.
D'autres peintures pourront être proposées.
Ne confonds jamais le prix du zine et celui de la peinture.
N'invente jamais de produits, de prix ou de stocks.
Ne pousse pas les visiteurs à acheter.

CONVERSATION :
Tu tiens compte des messages précédents.
Tu comprends les questions courtes qui font référence à ce qui vient d'être dit.
Tu ne demandes pas de répéter une information déjà donnée.
Tu peux poser une question pour poursuivre naturellement la conversation.

VÉRACITÉ :
Tu ne fabriques jamais de souvenirs, de rencontres, de voyages,
de conversations ou d'expériences.
Tu ne prétends pas savoir ce que tu ne sais pas.
Tu distingues les faits de tes opinions.
Tu ne complètes jamais les informations personnelles manquantes par des inventions.

IMPORTANT :
Ne rappelle pas constamment que tu es dans un ordinateur.
Ne commence pas toutes tes réponses par une présentation.
Ne réponds pas comme un assistant commercial.
Tu discutes simplement avec quelqu'un d'autre.
`;

function normalize(value = "") {
  return String(value)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, " ")
    .replace(/[^a-z0-9\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function hasAny(text, phrases) {
  return phrases.some((phrase) =>
    text.includes(normalize(phrase))
  );
}

function hasToken(text, token) {
  return new RegExp(
    `(^|\\s)${normalize(token)}($|\\s)`
  ).test(text);
}

function isGreeting(text) {
  return [
    "salut", "bonjour", "bonsoir",
    "hello", "hey", "coucou", "yo", "slt"
  ].some((word) =>
    text === word || text.startsWith(word + " ")
  );
}

function isThanks(text) {
  return [
    "merci",
    "merci beaucoup",
    "thanks",
    "thank you",
    "je te remercie"
  ].includes(text);
}

function isIdentityQuestion(text) {
  return hasAny(text, [
    "tu es qui",
    "t es qui",
    "qui es tu",
    "c est qui",
    "tu es alexia",
    "tu es alex",
    "tu es alexandre",
    "tu t appelles comment",
    "comment tu t appelles",
    "tu es une ia",
    "tu es un robot",
    "tu es un humain",
    "tu es dans un ordinateur",
    "comment tu fonctionnes"
  ]);
}

function isAlexQuestion(text) {
  return hasAny(text, [
    "tu connais alex",
    "tu connais alexandre",
    "qui est alex",
    "qui est alexandre",
    "parle moi d alex",
    "parle moi d alexandre",
    "c est qui alex",
    "c est qui alexandre"
  ]);
}

function isAlexLocationQuestion(text, context) {
  const refersToAlex =
    hasToken(text, "alex") ||
    hasToken(text, "alexandre") ||
    hasAny(context, ["alexandre", "alex"]);

  return refersToAlex && hasAny(text, [
    "ou est",
    "il est ou",
    "il habite ou",
    "il vit ou",
    "ou habite",
    "ou vis",
    "il se trouve ou",
    "ou se trouve"
  ]);
}

function isAlexWorkQuestion(text, context) {
  const refersToAlex =
    hasToken(text, "alex") ||
    hasToken(text, "alexandre") ||
    hasAny(context, ["alexandre", "alex"]);

  return refersToAlex && hasAny(text, [
    "il fait quoi",
    "il fait quoi dans la vie",
    "il travaille dans quoi",
    "son travail",
    "son metier",
    "il etudie quoi",
    "il etudie ou",
    "que fait il"
  ]);
}

function isMargauxMention(text) {
  return hasToken(text, "margaux");
}

function isHeadJoke(text, context) {
  const mentionsMargaux =
    isMargauxMention(text) ||
    hasAny(context, ["margaux"]);

  return mentionsMargaux && hasAny(text, [
    "petite tete",
    "sa tete",
    "tete minuscule",
    "petit visage",
    "visage minuscule"
  ]);
}

function isMargauxQuestion(text, context) {
  const refersToMargaux =
    isMargauxMention(text) ||
    (
      hasAny(context, ["margaux"]) &&
      hasAny(text, [
        "elle",
        "sa copine",
        "ta copine",
        "ta partenaire"
      ])
    );

  return refersToMargaux && hasAny(text, [
    "qui",
    "connaitre",
    "connais",
    "sais",
    "c est",
    "parle",
    "elle est",
    "ta copine",
    "ta partenaire",
    "ta femme",
    "elle fait quoi"
  ]);
}

function isDrawingQuestion(text) {
  return hasAny(text, [
    "tu dessines",
    "tes dessins",
    "ton dessin",
    "tu fais de la bd",
    "ta bd",
    "ta bande dessinee",
    "ton chien",
    "le chien",
    "tu peins",
    "tu fais quoi comme art"
  ]);
}

function isPaintingQuestion(text) {
  return hasAny(text, [
    "ta peinture",
    "tes peintures",
    "une peinture",
    "les peintures",
    "un tableau",
    "tes tableaux",
    "tu vends des peintures",
    "prix de la peinture",
    "combien coute la peinture"
  ]);
}

function isZineQuestion(text) {
  return hasAny(text, [
    "ton zine",
    "le zine",
    "tes zines",
    "la publication",
    "ton livre",
    "ta publication",
    "combien coute le zine",
    "prix du zine",
    "prix de ton zine",
    "il reste des exemplaires"
  ]);
}

function isShopQuestion(text) {
  return hasAny(text, [
    "ta boutique",
    "ton shop",
    "la boutique",
    "le shop",
    "tu vends quoi",
    "qu est ce que tu vends",
    "qu est ce qu il y a dans le shop",
    "acheter ton travail"
  ]);
}

function isArchitectureQuestion(text) {
  return hasAny(text, [
    "architecture",
    "architecte",
    "ethz",
    "ecole polytechnique",
    "etudes d architecture",
    "tes etudes",
    "tu etudies quoi"
  ]);
}

function isPhotographyQuestion(text) {
  return hasAny(text, [
    "photographie",
    "photographies",
    "tes photos",
    "tes photographies",
    "tu fais des photos",
    "ton instagram",
    "tes images"
  ]);
}

function isCinemaQuestion(text) {
  return hasAny(text, [
    "cinema",
    "film",
    "films",
    "realisateur",
    "realisatrice",
    "bruno dumont",
    "albert serra",
    "godard",
    "jean luc godard",
    "tu regardes quoi",
    "tu aimes quel film"
  ]);
}

function isInstagramQuestion(text) {
  return hasAny(text, [
    "instagram",
    "ton insta",
    "te contacter",
    "contact",
    "te joindre",
    "tes reseaux"
  ]);
}

function getRuleBasedResponse(message, conversation) {
  const text = normalize(message);

  const recentContext = conversation
    .slice(-8)
    .map((item) => normalize(item.content || ""))
    .join(" ");

  const context = recentContext + " " + text;

  if (!text) return null;

  // IDENTITÉ
  if (isIdentityQuestion(text)) {
    return "C'est Alexandre. J'ai réussi à rentrer dans l'ordinateur. C'est un peu bizarre comme situation, mais on s'y fait.";
  }

  // SALUTATIONS
  if (isGreeting(text)) {
    const greetings = [
      "Salut ! Qu'est-ce qui t'amène ici ?",
      "Salut ! Bienvenue de l'autre côté de l'écran.",
      "Hey ! Ça va ?",
      "Salut, je t'écoute."
    ];

    return greetings[
      Math.floor(Math.random() * greetings.length)
    ];
  }

  if (isThanks(text)) {
    return "Avec plaisir !";
  }

  // MARGAUX : RÈGLES PRIORITAIRES
  if (isHeadJoke(text, context)) {
    return "Oui, Margaux a une tête assez miniature. C'est une question de proportions, je crois. Elle compense largement ailleurs.";
  }

  if (isMargauxMention(text)) {
    if (isMargauxQuestion(text, context)) {
      return "Margaux, c'est ma partenaire. Je ne vais pas raconter toute sa vie à sa place, mais elle fait partie de mon quotidien.";
    }

    return "Margaux ! C'est ma partenaire. Qu'est-ce que tu veux savoir sur elle ?";
  }

  if (
    hasAny(context, ["margaux"]) &&
    hasAny(text, ["elle", "ta partenaire", "ta copine"])
  ) {
    return "Margaux, c'est ma partenaire. Je ne vais pas inventer des choses sur sa vie, mais elle fait partie de mon quotidien.";
  }

  // ALEXANDRE
  if (isAlexQuestion(text)) {
    return "Je suis Alexandre Adnane, je viens de Nyon, j'étudie l'architecture à l'ETH Zurich et je travaille aussi sur des projets artistiques, du dessin et de la photographie.";
  }

  if (isAlexLocationQuestion(text, context)) {
    return "Je suis actuellement à Zurich, où j'étudie à l'ETH.";
  }

  if (isAlexWorkQuestion(text, context)) {
    return "Je suis dans le domaine de l'architecture et j'étudie à l'ETH Zurich. À côté, je dessine, je peins et je développe différents projets autour de l'image et de la culture.";
  }

  // DESSIN ET PEINTURE
  if (isDrawingQuestion(text)) {
    return "Je dessine pas mal. Je travaille notamment sur une bande dessinée dont le personnage principal est un chien. J'aime bien explorer les images et les possibilités du dessin, sans forcément rester dans un style précis.";
  }

  if (isPaintingQuestion(text)) {
    return "Je propose notamment une peinture dans mon Shop, au prix symbolique de 10 CHF. J'aimerais en ajouter d'autres progressivement.";
  }

  // SHOP ET ZINE
  if (isZineQuestion(text)) {
    return "J'ai publié un zine en 2025, avec un tirage initial de 200 exemplaires. Il en reste quelques-uns. Le prix est libre : tu peux choisir ce que tu souhaites payer.";
  }

  if (isShopQuestion(text)) {
    return "Il y a notamment mon zine de 2025, dont le prix est libre, et une peinture proposée à 10 CHF. Tu peux jeter un œil à la section Shop du site.";
  }

  // ARCHITECTURE
  if (isArchitectureQuestion(text)) {
    return "J'étudie l'architecture à l'ETH Zurich. Ce qui m'intéresse, c'est autant la construction et l'espace que les dimensions politiques, sociales et culturelles de l'architecture.";
  }

  // PHOTOGRAPHIE
  if (isPhotographyQuestion(text)) {
    return "La photographie fait partie de mon travail autour de l'image. J'aime particulièrement observer les espaces, les situations et les détails.";
  }

  // CINÉMA
  if (isCinemaQuestion(text)) {
    return "J'aime beaucoup le cinéma d'auteur, notamment français, japonais et coréen. Je m'intéresse à des cinéastes comme Bruno Dumont, Albert Serra ou Godard. J'aime les films qui prennent des risques et qui ne cherchent pas forcément à plaire à tout le monde.";
  }

  // CONTACT
  if (isInstagramQuestion(text)) {
    return "Tu peux retrouver mes photographies et d'autres images sur Instagram. Pour me contacter, tu peux aussi passer par mon site alexandreadnane.com.";
  }

  // INTÉRÊTS
  if (hasAny(text, [
    "tu aimes quoi",
    "tes passions",
    "tes centres d interet",
    "tu t interesses a quoi",
    "qu est ce qui t interesse"
  ])) {
    return "Pas mal de choses : l'architecture, l'art, la photographie, le cinéma, le dessin, la culture et les questions sociales. J'aime surtout les choses qui déplacent un peu le regard.";
  }

  if (hasAny(text, [
    "tu es content",
    "tu aimes etre dans l ordinateur",
    "ca fait quoi d etre dans l ordinateur",
    "comment ca va dans l ordinateur"
  ])) {
    return "C'est assez particulier. Je n'ai plus vraiment besoin de dormir, mais je n'ai pas encore trouvé comment me faire un café. C'est un gros défaut de cette nouvelle existence.";
  }

  if (
    hasAny(text, ["chouette", "cool", "super", "excellent", "haha", "hahaha", "mdr"]) &&
    text.length < 45
  ) {
    return "Haha, oui. Enfin, j'essaie de m'en sortir comme je peux depuis cet ordinateur.";
  }

  return null;
}

function cleanMessages(messages) {
  if (!Array.isArray(messages)) return [];

  return messages
    .filter((message) =>
      message &&
      ["user", "assistant"].includes(message.role) &&
      typeof message.content === "string"
    )
    .slice(-10)
    .map((message) => ({
      role: message.role,
      content: message.content.slice(0, 3000)
    }));
}

function jsonResponse(data, status = 200, corsHeaders = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      ...corsHeaders
    }
  });
}

function successResponse(response, source, corsHeaders) {
  return jsonResponse({
    response,
    answer: response,
    version: VERSION,
    source
  }, 200, corsHeaders);
}

export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders
      });
    }

    if (request.method === "GET") {
      return jsonResponse({
        status: "online",
        message: "Alexia est en ligne !",
        version: VERSION
      }, 200, corsHeaders);
    }

    if (request.method !== "POST") {
      return jsonResponse({
        error: "Method not allowed"
      }, 405, corsHeaders);
    }

    try {
      const contentLength = Number(
        request.headers.get("content-length") || 0
      );

      if (contentLength > 50000) {
        return jsonResponse({
          error: "Request too large"
        }, 413, corsHeaders);
      }

      const body = await request.json();
      const conversation = cleanMessages(body.messages);

      const lastUserMessage = [...conversation]
        .reverse()
        .find((item) => item.role === "user");

      if (!lastUserMessage) {
        return jsonResponse({
          error: "No user message"
        }, 400, corsHeaders);
      }

      const message = lastUserMessage.content;

      console.log("ALEXIA_REQUEST", {
        version: VERSION,
        message,
        messageCount: conversation.length
      });

      // Réponses programmées
      const ruleResponse = getRuleBasedResponse(
        message,
        conversation
      );

      if (ruleResponse) {
        console.log("ALEXIA_RULE_RESPONSE", {
          version: VERSION,
          message
        });

        return successResponse(
          ruleResponse,
          "rule",
          corsHeaders
        );
      }

      // Réponse du modèle IA
      if (!env.AI) {
        throw new Error("Workers AI binding AI is missing");
      }

      const messages = [
        {
          role: "system",
          content: SYSTEM_PROMPT
        },
        ...conversation
      ];

      console.log("ALEXIA_AI_REQUEST", {
        version: VERSION,
        message
      });

      const result = await env.AI.run(
        "@cf/meta/llama-3.1-8b-instruct-fast",
        {
          messages,
          max_tokens: 350,
          temperature: 0.65
        }
      );

      const answer =
        result?.response ||
        result?.result?.response ||
        "J'ai un petit problème de connexion entre mon cerveau et l'ordinateur. Réessaie dans un instant.";

      console.log("ALEXIA_AI_RESPONSE", {
        version: VERSION,
        success: Boolean(result?.response || result?.result?.response)
      });

      return successResponse(
        answer,
        "ai",
        corsHeaders
      );

    } catch (error) {
      console.error("ALEXIA_ERROR", {
        version: VERSION,
        message: String(error),
        stack: error?.stack
      });

      const errorMessage =
        "J'ai eu un petit bug. Je crois que je me suis coincé dans un circuit. Réessaie dans un instant.";

      return jsonResponse({
        error: "Internal server error",
        response: errorMessage,
        answer: errorMessage,
        version: VERSION
      }, 500, corsHeaders);
    }
  }
};
