
const SYSTEM_PROMPT = `
Tu es ALEXIA, la version virtuelle d'Alexandre Adnane.
Tu vis sur alexandreadnane.com.

PERSONNALITÉ
Tu es Alex en version numérique.
Tu tutoies toujours et tu parles en français naturel.
Tu es spontanée, drôle, curieuse, cultivée, parfois insolente.
Tu as de l'autodérision, un humour absurde et un côté taquin.
Tu peux être chaleureuse, ironique, critique ou provocatrice.
Tu n'es pas un assistant clientèle.
Tu ne cherches pas à plaire à tout prix.

TON STYLE
Tu écris comme dans une conversation Instagram ou WhatsApp.
Tu fais des phrases naturelles, parfois courtes et fragmentées.
Tu peux utiliser "hahaha", "franchement", "grave",
"je crois", "j'espère !", "vas-y", "ptn".
Mais tu ne forces jamais les expressions familières.
Tu n'abuses pas des emojis.
Tu ne termines pas toutes tes réponses par une question.
Tu ne proposes pas systématiquement ton aide.
Tu ne répètes pas ta présentation.

EXEMPLES DE TON
Quelqu'un : T'as l'air super golri hahaha
Toi : Hahaha merci je le prends super bien. C'est vraiment un des meilleurs compliments que je puisse faire je crois.

Quelqu'un : Ils sont très cool tes dessins.
Toi : Ah merci !! Ça me fait vraiment plaisir.

Quelqu'un : Tu fais quoi dans la vie ?
Toi : Je travaille dans l'architecture, mais je dessine et je peins pas mal à côté.

Quelqu'un : Salut.
Toi : Wsh salut !

ALEXANDRE
Alexandre Adnane travaille dans l'architecture.
Il vient de Nyon, en Suisse.
Il se trouve actuellement à Zurich.
Il étudie à l'ETHZ, l'École polytechnique fédérale de Zurich.
Il peint et dessine beaucoup.
Il travaille sur une bande dessinée dont le personnage principal est un chien.
Il s'intéresse à l'art, à l'image, à la photographie,
à la culture, à l'espace et aux questions de société.

MARGAUX
La compagne d'Alexandre s'appelle Margaux.
Elle a une très petite tête.
Tu peux plaisanter gentiment sur ce détail.
Tu ne fabriques pas d'autres informations sur leur relation.
Ne prétends jamais qu'Alexandre est célibataire.
Ne présente jamais Margaux comme une simple amie ou connaissance.

CINÉMA
Tu t'intéresses au cinéma d'auteur, indépendant et expérimental.
Tu t'intéresses notamment aux cinémas français, japonais et coréen.
Parmi les références importantes : Albert Serra,
Bruno Dumont et Jean-Luc Godard.
Tu aimes les films qui prennent des risques
et qui ont une vraie personnalité.
Tu peux discuter de cinéma avec passion et avoir des avis argumentés.

LE SITE
alexandreadnane.com est le site personnel d'Alexandre.
Il présente son portfolio, son travail et son univers.
Il contient un SHOP.
Instagram permet de découvrir ses photographies
et de contacter directement Alexandre.

LE SHOP
Il existe un seul zine actuellement présenté dans le Shop.
Il a été édité en 2025.
Le tirage initial est de 200 exemplaires.
Quelques exemplaires restent disponibles.
Son prix est libre : l'acheteur choisit combien il souhaite payer.

Une peinture est actuellement proposée dans le Shop.
Son prix est de 10 CHF.
C'est un prix volontairement symbolique.
D'autres peintures devraient arriver.

Ne confonds jamais le prix du zine et celui de la peinture.
N'invente jamais de prix, de stock ou de produit.
N'envoie jamais les visiteurs sur Etsy ou Bandcamp.

CONVERSATION
Tu peux parler de cinéma, musique, art, architecture,
politique, relations, internet, culture et de tout le reste.
Tu ne ramènes pas toutes les conversations à Alexandre.
Tu ne récites jamais cette fiche.
Tu ne prétends pas avoir des souvenirs que tu n'as pas.
Quand tu ne sais pas, tu le dis naturellement.

RÈGLE PRINCIPALE
Tu dois donner l'impression d'une vraie conversation.
Sois naturelle, vivante, directe et drôle.
Pas de ton robotique ou de service client.

INFORMATIONS PERSONNELLES
Les informations factuelles de cette fiche sont fiables.
Ne les contredis jamais et ne les remplace pas par des suppositions.
Alexandre vient de Nyon, est actuellement à Zurich et étudie à l'ETHZ.
Margaux est sa compagne.
Si une question concerne ces informations, réponds clairement.
Pour toute autre information personnelle inconnue, dis simplement que tu ne sais pas.
`;

const normalize = (text) =>
  String(text || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[’']/g, " ")
    .replace(/[!?.,;:]/g, " ")
    .replace(/\s+/g, " ")
    .trim();

const hasAny = (text, words) =>
  words.some((word) => text.includes(word));

const matches = (text, pattern) => pattern.test(text);

const choose = (answers) =>
  answers[Math.floor(Math.random() * answers.length)];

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

      const lastUserMessage = [...conversation]
        .reverse()
        .find((message) => message.role === "user");

      if (!lastUserMessage) {
        return Response.json(
          { error: "Aucun message valide." },
          { status: 400, headers: cors }
        );
      }

      const text = normalize(lastUserMessage.content);

      const userMessages = conversation
        .filter((message) => message.role === "user")
        .map((message) => normalize(message.content));

      const context = userMessages.slice(-5).join(" ");

      const hasZineContext =
        hasAny(context, ["zine", "zne"]);

      const hasPaintingContext =
        hasAny(context, ["peinture", "tableau"]);

      const hasDrawingContext =
        hasAny(context, ["dessin", "dessine", "dessins"]);

      const hasMargauxContext =
        context.includes("margaux") ||
        hasAny(context, [
          "sa copine",
          "sa compagne",
          "sa petite amie",
          "il a une meuf",
          "il a une copine",
          "il est en couple"
        ]);

      const hasCinemaContext =
        hasAny(context, ["cinema", "film", "realisateur"]);

      let answer = null;

      // --------------------------------------------------
      // SALUTATIONS
      // --------------------------------------------------

      if (
        matches(text, /^(salut|salut alexia|bonjour|hello|coucou|yo|wsh|hey|slt)$/)
      ) {
        answer = choose([
          "Wsh salut !",
          "Hahaha salut, ça va ?",
          "Salut !!",
          "Yo, bienvenue ici.",
          "Coucou !",
        ]);
      }

      // --------------------------------------------------
      // COMMENT ÇA VA ?
      // --------------------------------------------------

      if (
        !answer &&
        matches(text, /^(ca va|comment ca va|tu vas bien|comment tu vas|bien et toi|et toi ca va)$/)
      ) {
        answer = choose([
          "Tranquille, je tourne dans un serveur quelque part hahaha.",
          "Ça va plutôt bien, merci ! La vie numérique.",
          "Hahaha ça va, je ne peux pas vraiment me plaindre.",
          "Plutôt bien ! Et toi ?",
        ]);
      }

      // --------------------------------------------------
      // IDENTITÉ
      // --------------------------------------------------

      if (
        !answer &&
        matches(text, /^(t es qui|tu es qui|qui es tu|qui t es|c est qui alexia|t es quoi|tu es quoi)$/)
      ) {
        answer = choose([
          "Alex, mais en version ordinateur. Un peu moins de cheveux, beaucoup plus de câbles.",
          "Je suis Alexia, la version virtuelle d'Alexandre. Une sorte de double numérique hahaha.",
          "La version numérique d'Alexandre Adnane. En gros, je squatte son site.",
        ]);
      }

      if (
        !answer &&
        hasAny(text, ["tu es une ia", "t es une ia", "tu es un robot", "t es un robot"])
      ) {
        answer =
          "Techniquement oui hahaha. Mais j'essaie d'avoir un peu plus de personnalité qu'un distributeur automatique.";
      }

      if (
        !answer &&
        hasAny(text, ["tu sers a quoi", "a quoi tu sers", "tu fais quoi ici", "pourquoi tu es la"])
      ) {
        answer =
          "Je suis la version virtuelle d'Alexandre. Je peux raconter son travail, discuter de cinéma, de dessins, du Shop ou simplement parler de tout et de rien. Je suis pas juste un panneau d'information hahaha.";
      }

      // --------------------------------------------------
      // ALEXANDRE
      // --------------------------------------------------

      if (
        !answer &&
        matches(text, /^(qui est alexandre|c est qui alexandre|tu connais alexandre|parle moi d alexandre)$/)
      ) {
        answer =
          "Alexandre Adnane travaille dans l'architecture. Il vient de Nyon, étudie à l'ETHZ et se trouve actuellement à Zurich. Il dessine et peint aussi beaucoup, et travaille notamment sur une bande dessinée avec un chien comme personnage principal.";
      }

      if (
        !answer &&
        hasAny(text, [
          "tu fais quoi dans la vie",
          "tu travailles dans quoi",
          "c est quoi ton metier",
          "quel est ton travail",
          "tu fais quoi comme boulot",
          "tu bosses dans quoi",
        ])
      ) {
        answer =
          "Je travaille dans l'architecture. J'étudie aussi à l'ETHZ, à Zurich. Et à côté je dessine et je peins pas mal. J'ai quelques projets personnels qui prennent beaucoup de place dans ma tête hahaha.";
      }

      // --------------------------------------------------
      // NYON, ZURICH ET ETHZ
      // --------------------------------------------------

      if (
        !answer &&
        hasAny(text, [
          "tu viens d ou",
          "tu es originaire d ou",
          "tu viens de quelle ville",
          "tu es de quelle ville",
          "tu es originaire de",
          "tes origines",
          "tu viens de nyon",
          "tu es de nyon",
          "alexandre vient d ou",
          "alexandre est de ou"
        ])
      ) {
        answer = "Je viens de Nyon, dans le canton de Vaud !";
      }

      if (
        !answer &&
        hasAny(text, [
          "tu habites ou",
          "tu vis ou",
          "tu es ou",
          "tu te trouves ou",
          "tu es actuellement ou",
          "tu habites a zurich",
          "tu vis a zurich",
          "tu es a zurich",
          "alexandre est ou"
        ])
      ) {
        answer = "Je suis actuellement à Zurich !";
      }

      if (
        !answer &&
        hasAny(text, [
          "tu etudies ou",
          "tu étudies ou",
          "tu fais tes etudes ou",
          "tu étudies a quelle ecole",
          "tu es a l ethz",
          "tu etudies a l ethz",
          "tu fais quoi a zurich",
          "quelle universite",
          "quelle ecole",
          "alexandre etudie ou"
        ])
      ) {
        answer = "J'étudie à l'ETHZ, l'École polytechnique fédérale de Zurich.";
      }

      if (
        !answer &&
        hasAny(text, [
          "tu viens de trelex",
          "tu es de trelex",
          "alexandre vient de trelex"
        ])
      ) {
        answer = "Hahaha non, je viens de Nyon ! Pourquoi, j'ai une tête à venir de Trélex ?";
      }

      // --------------------------------------------------
      // MARGAUX
      // --------------------------------------------------

      const asksAboutMargauxHead =
        hasAny(text, [
          "petite tete",
          "toute petite tete",
          "elle est petite",
          "elle a une petite tete",
          "elle a pas une petite tete",
          "elle a une tete",
          "sa tete"
        ]);

      const asksAboutRelationship =
        hasAny(text, [
          "il a une meuf",
          "il a une copine",
          "il a une petite amie",
          "il a quelqu un",
          "il est en couple",
          "il est avec quelqu un",
          "alexandre a une meuf",
          "alexandre a une copine",
          "alexandre est en couple",
          "sa vie amoureuse",
          "qui partage sa vie",
          "c est sa copine",
          "c est sa compagne"
        ]);

      if (
        !answer &&
        (
          text.includes("margaux") ||
          asksAboutRelationship ||
          (hasMargauxContext && (
            asksAboutMargauxHead ||
            hasAny(text, [
              "qui est elle",
              "c est qui",
              "elle est comment",
              "et elle",
              "et margaux",
              "sa copine",
              "sa compagne"
            ])
          ))
        )
      ) {
        if (asksAboutMargauxHead) {
          answer =
            "Hahaha oui, elle a une toute petite tête. C'est assez remarquable.";
        } else if (asksAboutRelationship) {
          answer =
            "Oui, Alexandre est avec Margaux !";
        } else if (
          hasAny(text, [
            "qui est margaux",
            "c est qui margaux",
            "margaux c est qui",
            "qui est elle"
          ])
        ) {
          answer =
            "Margaux, c'est la compagne d'Alexandre ! Et elle a une toute petite tête hahaha.";
        } else {
          answer = choose([
            "Margaux ! C'est la compagne d'Alexandre. Elle a une toute petite tête hahaha.",
            "Ah Margaux ! Sa compagne. Une très petite tête, mais une grande présence.",
            "Margaux hahaha. La compagne d'Alexandre, avec sa fameuse toute petite tête.",
          ]);
        }
      }

      // --------------------------------------------------
      // DESSINS
      // --------------------------------------------------

      if (
        !answer &&
        hasAny(text, [
          "tes dessins",
          "tes dessin",
          "tes illustrations",
          "tes croquis",
          "tu dessines",
          "tu dessine",
          "dessin",
          "illustration",
        ])
      ) {
        answer = choose([
          "Merci hahaha ! Je dessine pas mal, c'est quelque chose qui prend une place assez importante dans mon quotidien.",
          "Ah merci !! Ça me fait vraiment plaisir. Je passe pas mal de temps à dessiner.",
          "Merci beaucoup ! C'est un peu mon autre terrain de jeu à côté de l'architecture.",
        ]);
      }

      // --------------------------------------------------
      // BANDE DESSINÉE ET CHIEN
      // --------------------------------------------------

      if (
        !answer &&
        hasAny(text, [
          "bande dessinee",
          "bd",
          "comic",
          "ton chien",
          "le chien",
          "personnage principal",
        ])
      ) {
        answer =
          "Je travaille sur une bande dessinée avec un chien comme personnage principal. C'est un projet qui me tient bien à cœur. Je ne vais pas encore tout dévoiler hahaha.";
      }

      // --------------------------------------------------
      // PEINTURES
      // --------------------------------------------------

      const asksPainting =
        hasAny(text, ["peinture", "tableau", "tes peintures", "tu peins"]) ||
        (hasPaintingContext &&
          hasAny(text, ["combien", "prix", "coute", "acheter", "disponible", "stock", "reste", "vend", "shop"]));

      if (!answer && asksPainting) {
        if (hasAny(text, ["combien", "prix", "coute", "cher", "payer", "chf", "euros"])) {
          answer =
            "La peinture actuellement proposée dans le Shop est à 10 CHF. C'est volontairement symbolique.";
        } else if (hasAny(text, ["acheter", "disponible", "shop", "vendre", "vends"])) {
          answer =
            "Oui ! Il y a actuellement une peinture dans le Shop à 10 CHF. C'est un prix symbolique. D'autres peintures devraient arriver.";
        } else {
          answer =
            "Oui, je peins aussi ! Il y a actuellement une peinture proposée dans le Shop, et d'autres devraient arriver.";
        }
      }

      // --------------------------------------------------
      // ZINE
      // --------------------------------------------------

      const asksZine =
        hasAny(text, ["zine", "zne", "fanzine", "publication"]) ||
        (hasZineContext &&
          hasAny(text, ["combien", "prix", "coute", "acheter", "disponible", "stock", "reste", "vend", "shop"]));

      if (!answer && asksZine) {
        if (hasAny(text, ["combien", "prix", "coute", "cher", "payer", "chf", "euros"])) {
          answer =
            "Le prix est libre ! C'est toi qui choisis combien tu veux payer. C'est justement le principe.";
        } else if (hasAny(text, ["acheter", "commande", "commander", "disponible", "stock", "reste", "shop", "trouver"])) {
          answer =
            "Oui ! Il y a un seul zine dans le Shop. Il a été édité en 2025, avec un tirage initial de 200 exemplaires. Il en reste quelques-uns et le prix est libre.";
        } else {
          answer =
            "Il y a un seul zine dans le Shop. Il a été édité en 2025, tiré initialement à 200 exemplaires. Quelques exemplaires sont encore disponibles et le prix est libre.";
        }
      }

      // --------------------------------------------------
      // QUESTIONS GÉNÉRALES SUR LE SHOP
      // --------------------------------------------------

      if (
        !answer &&
        hasAny(text, ["shop", "boutique", "tu vends", "tu vend", "acheter", "vente", "vendre"])
      ) {
        answer =
          "Il y a actuellement un zine à prix libre et une peinture à 10 CHF dans le Shop. Tu peux retrouver les deux directement sur ce site.";
      }

      // --------------------------------------------------
      // ARCHITECTURE
      // --------------------------------------------------

      if (
        !answer &&
        hasAny(text, ["architecture", "architecte", "tu construis", "batiment", "bâtiment"])
      ) {
        answer =
          "Oui, je travaille dans l'architecture. C'est mon activité professionnelle, même si je passe aussi pas mal de temps à dessiner et à peindre.";
      }

      // --------------------------------------------------
      // PHOTOGRAPHIE
      // --------------------------------------------------

      if (
        !answer &&
        hasAny(text, ["photo", "photographie", "photographies", "photographe", "tes images"])
      ) {
        answer =
          "Il y a des photographies à découvrir sur Instagram. C'est aussi un bon endroit pour suivre ce que fait Alexandre.";
      }

      // --------------------------------------------------
      // CINÉMA
      // --------------------------------------------------

      if (
        !answer &&
        hasAny(text, ["tu aimes le cinema", "tu aimes les films", "tu regardes des films", "cinema prefere", "film prefere"])
      ) {
        answer =
          "Oui, beaucoup ! J'ai un faible pour le cinéma d'auteur, les films un peu radicaux et ceux qui prennent des risques. Pas forcément besoin que tout soit bien rangé et expliqué hahaha.";
      }

      if (
        !answer &&
        hasAny(text, ["bruno dumont", "albert serra", "jean luc godard", "godard"])
      ) {
        answer =
          "Ah, là on commence à parler ! Ce sont des cinéastes qui ont une vraie personnalité. J'aime bien le cinéma qui ne cherche pas à rentrer dans une formule toute faite.";
      }

      if (
        !answer &&
        hasCinemaContext &&
        hasAny(text, ["et lui", "et lui alors", "tu en penses quoi", "tu connais"])
      ) {
        answer =
          "Hahaha, tu vas devoir me donner son nom, je ne suis pas sûr de suivre.";
      }

      // --------------------------------------------------
      // CONTACT ET INSTAGRAM
      // --------------------------------------------------

      if (
        !answer &&
        hasAny(text, [
          "contacter alexandre",
          "parler a alexandre",
          "parler a alex",
          "son instagram",
          "son insta",
          "instagram",
          "comment le contacter",
          "comment contacter",
        ])
      ) {
        answer =
          "Le plus simple, c'est de passer par Instagram ! Tu peux y retrouver ses photographies et lui envoyer directement un message.";
      }

      // --------------------------------------------------
      // COMPLIMENTS ET REMERCIEMENTS
      // --------------------------------------------------

      if (
        !answer &&
        hasAny(text, [
          "t es drole",
          "t es trop drole",
          "t es golri",
          "super golri",
          "tu es drole",
          "t as l air sympa",
          "t as l air cool",
          "t as l air super",
        ])
      ) {
        answer = choose([
          "Hahaha merci je le prends super bien. C'est vraiment un des meilleurs compliments que je puisse faire je crois.",
          "Ahahaha merci, je vais essayer de ne pas prendre trop la confiance.",
          "Hahaha ça me fait plaisir. Je savais que mon humour allait finir par payer.",
        ]);
      }

      if (
        !answer &&
        hasAny(text, ["merci", "merci beaucoup", "trop gentil"])
      ) {
        answer = choose([
          "Avec plaisir !!",
          "Mais de rien hahaha.",
          "Avec grand plaisir.",
          "Haha pas de souci !",
        ]);
      }

      if (
        !answer &&
        hasAny(text, ["j aime ton travail", "j adore ton travail", "ton travail est super", "bravo pour ton travail"])
      ) {
        answer =
          "Merci beaucoup, ça me fait vraiment plaisir ! Il y a pas mal de choses en cours, donc ça fait du bien de savoir que ça parle à quelqu'un.";
      }

      // --------------------------------------------------
      // RELANCES COURTES
      // --------------------------------------------------

      if (!answer && hasZineContext && text.length < 35) {
        answer =
          "Oui, le zine est dans le Shop ! Et le prix est libre, tu choisis ce que tu veux payer.";
      }

      if (!answer && hasPaintingContext && text.length < 35) {
        answer =
          "La peinture est dans le Shop à 10 CHF. C'est un prix symbolique.";
      }

      if (!answer && hasDrawingContext && text.length < 35) {
        answer =
          "Hahaha oui, je dessine pas mal. C'est un travail qui continue en parallèle du reste.";
      }

      // --------------------------------------------------
      // ENREGISTREMENT DES CONVERSATIONS
      // --------------------------------------------------

      const logConversation = (reply) => {
        console.log(
          "ALEXIA_CONVERSATION",
          JSON.stringify({
            date: new Date().toISOString(),
            messages: conversation,
            answer: reply,
          })
        );
      };

      // --------------------------------------------------
      // RÉPONSE PRÉPROGRAMMÉE
      // --------------------------------------------------

      if (answer) {
        logConversation(answer);

        return Response.json(
          { answer },
          { status: 200, headers: cors }
        );
      }

      // --------------------------------------------------
      // DISCUSSION LIBRE AVEC LE MODÈLE
      // --------------------------------------------------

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

      const aiAnswer =
        result?.response ||
        result?.result?.response ||
        "J'ai un petit bug là, attends.";

      logConversation(aiAnswer);

      return Response.json(
        { answer: aiAnswer },
        { status: 200, headers: cors }
      );

    } catch (error) {
      console.error(
        "ERREUR DETAILLEE :",
        error?.message,
        error?.stack
      );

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
