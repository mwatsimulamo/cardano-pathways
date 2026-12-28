---
id: eutxo-and-validators
title: eUTXO et validateurs
whyItMatters: Un contrat Cardano ne fait rien tout seul. Il regarde une transaction et répond oui ou non.
action: Prenez un accord simple, comme une caution rendue après une location. Écrivez les conditions qui doivent être vraies pour que l'argent sorte.
---

Imaginez un contrat comme une serrure sur une boîte de fonds. Tout le monde peut y déposer des fonds. Pour les sortir, une transaction doit satisfaire la serrure. Sur Cardano, cette serrure s'appelle un **validateur**.

Il décide à partir de trois éléments :

- **Le datum :** l'information rangée avec les fonds, par exemple qui a versé la caution et jusqu'à quand.
- **Le redeemer :** ce que veut faire la personne qui ouvre la boîte, par exemple « annuler » ou « récupérer ».
- **Le contexte :** toute la transaction, avec ce qui entre, ce qui sort, les signatures et les limites de temps.

Ce qu'un validateur ne peut pas faire compte autant. Il ne peut ni envoyer des fonds de lui-même, ni appeler un site web, ni tirer un nombre au hasard.

Un projet a donc deux moitiés. **Sur la blockchain**, le validateur vérifie. **En dehors**, votre application prépare une transaction qu'il acceptera. Le portail les compare à un juge, qui vérifie l'accord, et à un avocat, qui le rédige.
