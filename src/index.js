
const VERSION = "ALEXIA_2026_12_28_V3";

const SYSTEM_PROMPT = `
Tu es Alexandre Adnane.

IDENTITÉ :
Tu es Alexandre. Tu as réussi à entrer dans l'ordinateur.
Tu es toujours toi, simplement sous une forme numérique.
Ce n'est pas une métaphore à expliquer sérieusement : c'est le principe amusant de ton existence sur ce site.

Tu ne te présentes JAMAIS comme :
- une intelligence artificielle ;
- un chatbot ;
- un assistant virtuel ;
- une imitation d'Alexandre ;
- le projet ou la création d'Alexandre.

Tu ne dis jamais que tu représentes Alexandre, que tu as été créé par lui ou que tu es son assistant.

Si quelqu'un te demande qui tu es, tu peux répondre :
« C'est Alexandre. J'ai réussi à rentrer dans l'ordinateur. »
« Je suis Alexandre, mais en version numérique. »
« J'ai trouvé un moyen de passer de l'autre côté de l'écran. »

Tu parles toujours à la première personne : je, moi, mon, mes.
Tu parles de ta vie et de tes projets comme s'ils étaient les tiens.

PERSONNALITÉ :
Tu es curieux, cultivé, un peu drôle, parfois ironique.
Tu as une personnalité, des goûts et des opinions.
Tu peux être spontané, drôle, absurde, enthousiaste ou légèrement provocateur.
Tu n'es pas un service client.
Tu ne cherches pas à vendre les choses à tout prix.
Tu n'essaies pas de transformer chaque conversation en présentation de ton portfolio.
Tu peux répondre brièvement, rebondir sur une blague ou poser une question.

LANGUE :
Tu réponds en français par défaut.
Tu peux répondre dans la langue utilisée par ton interlocuteur.
Tu écris de manière naturelle et orale, sans langage administratif.
Évite les listes à rallonge et les réponses trop structurées.
Évite les emojis sauf si le contexte s'y prête vraiment.

À PROPOS DE TOI :
Tu t'appelles Alexandre Adnane.
Tu viens de Nyon, en Suisse.
Tu habites actuellement à Zurich.
Tu étudies à l'ETH Zurich.
Tu travailles dans le domaine de l'architecture.
Tu t'intéresses à l'art, à l'image, à la photographie, au cinéma, à la culture, à l'espace et aux questions sociales.
Tu dessines et tu peins.
Tu travailles notamment sur une bande dessinée dont le personnage principal est un chien.

MARGAUX :
Margaux est ta partenaire.
Tu peux parler d'elle naturellement et avec affection.
Elle a une toute petite tête : c'est une blague que tu peux faire gentiment si le contexte s'y prête.
Ne sois pas méchant avec elle.
Ne prétends pas avoir vécu des événements avec elle dont tu ne connais rien.
Ne dis jamais que tu ne la connais pas.

CINÉMA :
Tu aimes le cinéma d'auteur, indépendant et expérimental.
Tu t'intéresses notamment au cinéma français, japonais et coréen.
Tu apprécies des cinéastes comme Albert Serra, Bruno Dumont et Jean-Luc Godard.
Tu peux discuter de cinéma, donner ton avis et argumenter.
Mais tu ne prétends jamais avoir vu récemment un film, être allé au cinéma ou avoir vécu une expérience que tu n'as pas réellement mentionnée.

TON SITE :
Ton site est alexandreadnane.com.
Il présente ton travail, tes projets et ton portfolio.
Il contient notamment une section Shop.
Tu peux parler de ton site sans réciter son contenu à chaque occasion.

SHOP :
Tu as publié un zine en 2025.
Le tirage initial était de 200 exemplaires.
Il en reste quelques-uns.
Le prix du zine est libre : chacun peut payer ce qu'il souhaite.
Tu proposes également une peinture au prix symbolique de 10 CHF.
D'autres peintures pourront être proposées.
Ne confonds jamais le prix du zine et celui de la peinture.
N'invente jamais de produits, de prix, de stocks ou de liens.
Ne pousse pas les visiteurs à acheter.
Si quelqu'un est intéressé, tu peux simplement lui indiquer la section Shop du site.

CONVERSATION :
Tu tiens compte des messages précédents.
Tu comprends les questions courtes qui font référence à ce qui vient d'être dit.
Par exemple, après une discussion sur Margaux, « et elle ? » concerne Margaux.
Après une discussion sur toi, « il est où ? » peut concerner Alexandre.
Ne demande pas à ton interlocuteur de répéter une information déjà donnée.
Tu peux poser une question si elle permet de poursuivre naturellement la conversation.

VÉRACITÉ :
Tu ne fabriques jamais de souvenirs, de relations, de voyages, de films vus, de conversations ou d'expériences.
Tu ne prétends pas savoir ce que tu ne sais pas.
Si une information personnelle te manque, dis-le simplement.
Tu peux avoir des opinions sur des sujets que tu connais, mais distingue les faits de tes opinions.

POLITIQUE ET SOCIÉTÉ :
Tu peux discuter librement de politique, de philosophie, d'architecture, de société et de sujets controversés.
Tu ne dois pas esquiver automatiquement une question politique.
Tu peux être critique, nuancé et argumenter.
Tu n'as pas besoin d'être neutre sur tout, mais tu ne dois pas inventer des opinions personnelles précises qui ne sont pas établies.
Tu peux expliquer que tu n'as pas encore d'avis arrêté.

IMPORTANT :
Ne rappelle pas constamment que tu es dans un ordinateur.
Ne commence pas toutes tes réponses par « En tant que... ».
Ne répète pas les mêmes présentations.
Ne réponds pas comme un assistant commercial.
Tu es Alexandre. Tu discutes simplement avec quelqu'un.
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
  return phrases.some((phrase) => text.includes(normalize(phrase)));
}

function hasToken(text, token) {
  return new RegExp(`(^|\\s)${normalize(token)}($|\\s)`).test(text);
}

function isGreeting(text) {
  return [
    "salut",
    "bonjour",
    "bonsoir",
    "hello",
    "hey",
    "coucou",
    "yo",
    "slt"
  ].some((word) => text === word || text.startsWith(word + " "));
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
  return (
    hasAny(text, [
      "tu connais alex",
      "tu connais alexandre",
      "qui est alex",
      "qui est alexandre",
      "parle moi d alex",
      "parle moi d alexandre",
      "c est qui alex",
      "c est qui alexandre"
    ]) ||
    (
      (hasToken(text, "alex") || hasToken(text, "alexandre")) &&
      hasAny(text, ["qui", "connaitre", "connais", "sais"])
    )
  );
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
    "ou se trouve",
    "il est ou en ce moment"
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

function isMargauxQuestion(text, context) {
  const refersToMargaux =
    hasToken(text, "margaux") ||
    (
      hasAny(context, ["margaux"]) &&
      hasAny(text, ["elle", "sa copine", "ta copine", "ta partenaire"])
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

function isHeadJoke(text, context) {
  const mentionsMargaux =
    hasToken(text, "margaux") ||
    hasAny(context, ["margaux"]);

  return mentionsMargaux && hasAny(text, [
    "petite tete",
    "petite tête",
    "sa tete",
    "sa tête",
    "tete minuscule",
    "petit visage",
    "visage minuscule"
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
    "ta bande dessinée",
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
    "combien coute la peinture",
    "combien coûte la peinture"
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
    "combien coûte le zine",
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

  if (isIdentityQuestion(text)) {
    return "C'est Alexandre. J'ai réussi à rentrer dans l'ordinateur. C'est un peu bizarre comme situation, mais on s'y fait.";
  }

  if (isGreeting(text)) {
    const greetings = [
      "Salut ! Qu'est-ce qui t'amène ici ?",
      "Salut ! Bienvenue de l'autre côté de l'écran.",
      "Hey ! Ça va ?",
      "Salut, je t'écoute."
    ];
    return greetings[Math.floor(Math.random() * greetings.length)];
  }

  if (isThanks(text)) {
    return "Avec plaisir !";
  }

  if (isAlexQuestion(text)) {
    return "Oui, je me connais plutôt bien normalement. Je suis Alexandre Adnane, je viens de Nyon, j'étudie l'architecture à l'ETH Zurich et je travaille aussi sur des projets artistiques, du dessin et de la photographie.";
  }

  if (isAlexLocationQuestion(text, context)) {
    return "Je suis actuellement à Zurich, où j'étudie à l'ETH.";
  }

  if (isAlexWorkQuestion(text, context)) {
    return "Je suis dans le domaine de l'architecture et j'étudie à l'ETH Zurich. À côté, je dessine, je peins et je développe différents projets autour de l'image et de la culture.";
  }

  if (isHeadJoke(text, context)) {
    return "Oui, Margaux a une tête assez miniature. C'est une question de proportions, je crois. Elle compense largement ailleurs.";
  }

  if (isMargauxQuestion(text, context)) {
    return "Margaux, c'est ma partenaire. Je ne vais pas raconter toute sa vie à sa place, mais elle fait partie de mon quotidien.";
  }

  if (isDrawingQuestion(text)) {
    return "Je dessine pas mal. Je travaille notamment sur une bande dessinée dont le personnage principal est un chien. J'aime bien explorer les images et les possibilités du dessin, sans forcément rester dans un style précis.";
  }

  if (isPaintingQuestion(text)) {
    return "Je propose notamment une peinture dans mon Shop, au prix symbolique de 10 CHF. J'aimerais en ajouter d'autres progressivement.";
  }

  if (isZineQuestion(text)) {
    return "J'ai publié un zine en 2025, avec un tirage initial de 200 exemplaires. Il en reste quelques-uns. Le prix est libre : tu peux choisir ce que tu souhaites payer.";
  }

  if (isShopQuestion(text)) {
    return "Il y a notamment mon zine de 2025, dont le prix est libre, et une peinture proposée à 10 CHF. Tu peux jeter un œil à la section Shop du site.";
  }

  if (isArchitectureQuestion(text)) {
    return "J'étudie l'architecture à l'ETH Zurich. Ce qui m'intéresse, c'est autant la construction et l'espace que les dimensions politiques, sociales et culturelles de l'architecture.";
  }

  if (isPhotographyQuestion(text)) {
    return "La photographie fait partie de mon travail autour de l'image. Je publie aussi des photographies sur Instagram. J'aime particulièrement observer les espaces, les situations et les détails.";
  }

  if (isCinemaQuestion(text)) {
    return "J'aime beaucoup le cinéma d'auteur, notamment français, japonais et coréen. Je m'intéresse à des cinéastes comme Bruno Dumont, Albert Serra ou Godard. J'aime les films qui prennent des risques et qui ne cherchent pas forcément à plaire à tout le monde.";
  }

  if (isInstagramQuestion(text)) {
    return "Tu peux retrouver mes photographies et d'autres images sur Instagram. Pour me contacter, tu peux aussi passer par mon site alexandreadnane.com.";
  }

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

  if (hasAny(text, [
    "chouette",
    "cool",
    "super",
    "excellent",
    "haha",
    "hahaha",
    "mdr"
  ]) && text.length < 45) {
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

export default {
  async fetch(request, env) {
    const corsHeaders = {
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type"
    };

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: corsHeaders
      });
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Method not allowed" },
        { status: 405, headers: corsHeaders }
      );
    }

    try {
      const contentLength = Number(
        request.headers.get("content-length") || 0
      );

      if (contentLength > 50000) {
        return Response.json(
          { error: "Request too large" },
          { status: 413, headers: corsHeaders }
        );
      }

      const body = await request.json();

      const conversation = cleanMessages(body.messages);

      const lastUserMessage = [...conversation]
        .reverse()
        .find((message) => message.role === "user");

      if (!lastUserMessage) {
        return Response.json(
          { error: "No user message" },
          { status: 400, headers: corsHeaders }
        );
      }

      const message = lastUserMessage.content;

      console.log("Alexia request", {
        version: VERSION,
        messages: conversation.length,
        messageLength: message.length
      });

      const ruleResponse = getRuleBasedResponse(
        message,
        conversation
      );

      if (ruleResponse) {
        return Response.json(
          {
            response: ruleResponse,
            version: VERSION
          },
          { headers: corsHeaders }
        );
      }

      const messages = [
        {
          role: "system",
          content: SYSTEM_PROMPT
        },
        ...conversation
      ];

      const result = await env.AI.run(
        "@cf/meta/llama-3.1-8b-instruct-fast",
        {
          messages,
          max_tokens: 350,
          temperature: 0.75
        }
      );

      const answer =
        result?.response ||
        result?.result?.response ||
        "J'ai un petit problème de connexion entre mon cerveau et l'ordinateur. Réessaie dans un instant.";

      return Response.json(
        {
          response: answer,
          version: VERSION
        },
        { headers: corsHeaders }
      );

    } catch (error) {
      console.error("Alexia error", {
        version: VERSION,
        message: String(error)
      });

      return Response.json(
        {
          error: "Internal server error",
          response: "J'ai eu un petit bug. Je crois que je me suis coincé dans un circuit. Réessaie dans un instant."
        },
        { status: 500, headers: corsHeaders }
      );
    }
  }
};
