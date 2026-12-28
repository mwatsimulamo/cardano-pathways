---
id: how-cardano-works
title: How Cardano works
whyItMatters: Nobody is in charge of the record. A public draw decides who writes the next page, and everyone else checks it.
action: Explain to yourself, in your own words, why nobody can quietly change an old transaction.
---

Imagine a notebook that thousands of people copy at the same time. To add a page, they need to agree on who writes it. Here is how Cardano does it:

1. You sign a transaction in your wallet, for example “send 10 ADA to Amina”.
2. The network draws the next writer among the **stake pools**, servers that stay online day and night. The more ADA is entrusted to a pool, the better its chances.
3. The chosen pool puts the waiting transactions in a **block**, a new page of the notebook. A block appears about every 20 seconds.
4. The other computers check every transaction before accepting the block.

Each block refers to the one before it. Changing an old page would break all the following ones, and everyone would see it.

This way of choosing by the ADA entrusted is called **proof of stake**. Other blockchains, such as Bitcoin, choose by computing power, which uses far more electricity. Cardano's version is called **Ouroboros**. Researchers published and reviewed it before it was put into use.

A simple transfer costs about 0.17 ADA in 2026. You see the fee before you sign, and it doesn't rise when the network is busy.
