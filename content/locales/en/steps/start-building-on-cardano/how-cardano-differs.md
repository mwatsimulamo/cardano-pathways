---
id: how-cardano-differs
title: How Cardano Development Differs
whyItMatters: Think of cash, not of a bank account. You spend whole notes and get change back.
action: Work this out on paper. You have two notes, 10 and 5 ADA, and you send 12. Which notes go in, and what comes out?
---

On many blockchains, an account has a balance, and a program changes it. Cardano works more like cash:

- Your balance is the sum of several “notes”, called **UTXOs**.
- A transaction uses whole notes and creates new ones: one for the recipient, and one with your change.
- Each note can only be spent once.

This changes how you design an application:

- **You know the result in advance.** The transaction is fully built before it is sent, so its fee and its effect are known before signing.
- **A smart contract doesn't act.** It looks at a transaction and answers yes or no. Your code, outside the blockchain, does the building.
- **Two people can't use the same note at once.** One transaction passes and the other is rejected. Applications avoid this by splitting funds into several notes or by grouping requests.

If you come from Ethereum, this is the main habit to change. The developer portal has a page that translates each concept.
