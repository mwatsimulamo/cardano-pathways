---
id: plutus-landscape
title: Choisir un langage
whyItMatters: Tous les langages finissent en un même type de script sur la blockchain. Prenez celui que vous aurez plaisir à tester.
action: Lisez le même petit exemple dans deux langages, puis gardez celui que vous comprenez le mieux.
---

Le réseau exécute un petit langage appelé **Plutus Core**. Personne ne l'écrit à la main. On écrit dans un langage plus confortable, qui est ensuite compilé :

- **Aiken** a été créé uniquement pour Cardano. Sa syntaxe est simple et les tests sont intégrés. La plupart des nouveaux projets le choisissent.
- **Plinth**, l'ancien Plutus Tx, s'écrit dans Haskell. Il convient aux équipes qui connaissent déjà ce langage.
- **Plutarch** est une bibliothèque Haskell proche du code final. On la choisit quand le coût d'exécution compte énormément.

Si vous n'avez pas de préférence, commencez par Aiken. C'est le chemin le plus court vers un premier contrat testé.

Demandez-vous aussi si vous avez vraiment besoin d'un contrat. Les **scripts natifs** couvrent déjà deux cas courants sans code Plutus : exiger plusieurs signatures et bloquer des fonds jusqu'à une date. Le contrat le plus simple à sécuriser est celui qu'on n'a pas eu à écrire.
