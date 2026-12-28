---
id: plutus-landscape
title: Choose a Language
whyItMatters: All the languages end up as the same kind of script on the blockchain. Choose the one you will enjoy testing.
action: Read the same short example in two languages, then keep the one you understand better.
---

The network runs a small language called **Plutus Core**. Nobody writes it by hand. You write in a more comfortable language, which is then compiled:

- **Aiken** was made only for Cardano. Its syntax is simple, and its tests are built in. Most new projects now choose it.
- **Plinth**, formerly Plutus Tx, is written inside Haskell. It suits teams that already know that language.
- **Plutarch** is a Haskell library close to the final code. It is chosen when every bit of execution cost matters.

If you have no preference, start with Aiken. It is the shortest route to a first tested contract.

Also ask whether you need a contract at all. **Native scripts** already cover two common cases without any Plutus code: requiring several signatures, and blocking funds until a date. The simplest contract to secure is the one you didn't have to write.
