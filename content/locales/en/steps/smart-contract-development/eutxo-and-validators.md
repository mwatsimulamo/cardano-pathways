---
id: eutxo-and-validators
title: eUTXO and Validators
whyItMatters: A Cardano contract does nothing by itself. It looks at a transaction and answers yes or no.
action: Take a simple agreement, such as a deposit returned after a rental. Write the conditions that must be true for the money to leave.
---

Think of a contract as a lock on a box of funds. Anyone can put funds in. To take them out, a transaction must satisfy the lock. On Cardano, this lock is called a **validator**.

It makes its decision from three things:

- **The datum:** the information stored with the funds, for example who made the deposit and until when.
- **The redeemer:** what the person opening the box wants to do, for example “cancel” or “collect”.
- **The context:** the whole transaction, with what goes in, what goes out, the signatures and the time limits.

What a validator can't do is just as important. It can't send funds by itself, call a website or pick a random number.

So a project has two halves. **On the blockchain**, the validator checks. **Outside it**, your application prepares a transaction that the validator will accept. The portal compares them to a lawyer who writes an agreement and a judge who checks that it follows the rules.
