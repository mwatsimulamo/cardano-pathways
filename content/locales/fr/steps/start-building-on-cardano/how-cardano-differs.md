---
id: how-cardano-differs
title: Ce qui change avec Cardano
whyItMatters: Pensez à de l'argent liquide, pas à un compte bancaire. On dépense des billets entiers et on récupère la monnaie.
action: Cherchez sur papier. Vous avez deux billets, de 10 et 5 ADA, et vous en envoyez 12. Quels billets entrent, et qu'est-ce qui sort ?
---

Sur beaucoup de blockchains, un compte a un solde, et un programme le modifie. Cardano ressemble plutôt à de l'argent liquide :

- Votre solde est la somme de plusieurs « billets », appelés **UTXO**.
- Une transaction utilise des billets entiers et en crée de nouveaux : un pour le destinataire, et un avec votre monnaie.
- Chaque billet ne peut être dépensé qu'une fois.

Cela change la façon de concevoir une application :

- **Le résultat est connu d'avance.** La transaction est entièrement construite avant l'envoi. On connaît donc ses frais et son effet avant de signer.
- **Un smart contract n'agit pas.** Il regarde une transaction et répond oui ou non. C'est votre code, hors de la blockchain, qui la construit.
- **Deux personnes ne peuvent pas utiliser le même billet en même temps.** Une transaction passe, l'autre est rejetée. Les applications l'évitent en répartissant les fonds dans plusieurs billets ou en regroupant les demandes.

Si vous venez d'Ethereum, c'est la principale habitude à changer. Le portail développeur a une page qui traduit chaque notion.
