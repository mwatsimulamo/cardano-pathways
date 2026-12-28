---
id: first-meaningful-action
title: Write a First Contract
whyItMatters: Write first what must be refused. That is where the bugs that cost money hide.
action: Finish the contract with at least one accepted case and three refused cases. Then ask someone to find a fourth.
---

Here is a first project of the right size: **funds that only their owner can take back, after a date**.

1. Write the rules in plain words. “The owner has signed” and “the date has passed”.
2. Put the owner and the date in the datum.
3. Write the validator, which checks both conditions.
4. Test the case that should pass.
5. Test the cases that should fail: wrong signature, too early, missing signature.
6. On Preprod, lock some test ADA, then take it back.

Two mistakes to know about from the start:

- **Trusting the datum.** Anyone can send funds to your contract with any information in it. Your code must cope with that.
- **Looking at only one box.** A transaction can open several boxes at once. A contract that checks each one separately can count the same payment twice. The curriculum calls this “double satisfaction” and shows how to avoid it.

If you get stuck, ask a question with your code, what you expected and what you got.
