---
id: first-meaningful-action
title: Écrire un premier contrat
whyItMatters: Écrivez d'abord ce qui doit être refusé. C'est là que se cachent les bugs qui coûtent de l'argent.
action: Terminez le contrat avec au moins un cas accepté et trois cas refusés. Demandez ensuite à quelqu'un d'en trouver un quatrième.
---

Voici un premier projet à la bonne taille : **des fonds que seul leur propriétaire peut reprendre, après une date**.

1. Écrivez les règles avec des mots simples. « Le propriétaire a signé » et « la date est passée ».
2. Mettez le propriétaire et la date dans le datum.
3. Écrivez le validateur, qui vérifie les deux conditions.
4. Testez le cas qui doit passer.
5. Testez les cas qui doivent échouer : mauvaise signature, trop tôt, signature absente.
6. Sur Preprod, bloquez des ADA de test, puis reprenez-les.

Deux erreurs à connaître dès le départ :

- **Faire confiance au datum.** N'importe qui peut envoyer des fonds à votre contrat avec n'importe quelle information. Votre code doit le supporter.
- **Ne regarder qu'une boîte.** Une transaction peut ouvrir plusieurs boîtes à la fois. Un contrat qui vérifie chacune séparément peut compter deux fois le même paiement. On appelle cela « double satisfaction » en anglais, et le programme montre comment l'éviter.

Si vous êtes bloqué, posez une question avec votre code, ce que vous attendiez et ce que vous obtenez.
