---
id: first-build-action
title: Take a First Build Action
whyItMatters: Build, sign, submit. Every Cardano application does these three things.
action: Send 2 test ADA with your own code, then change the amount and send again.
---

Your first goal is to send test ADA with a program. The developer portal guides you through three steps:

1. **Build.** You give the recipient's address and the amount. The library chooses the notes to spend and calculates the fee and the change.
2. **Sign.** Your test wallet approves the transaction.
3. **Submit.** The transaction goes to the network, and you receive its identifier.

Search for that identifier in an explorer set to Preprod. You will see your notes going in, the new ones coming out and the fee. That one page brings together everything you have read so far.

If you are blocked:

- Check that the wallet, the provider and the explorer are all on the same network. It is the most common cause.
- Wait a minute, until a new block appears.
- Copy the exact error message into Cardano Stack Exchange's search.

Next, try the wallet connection page. You will have the smallest complete application there is.
