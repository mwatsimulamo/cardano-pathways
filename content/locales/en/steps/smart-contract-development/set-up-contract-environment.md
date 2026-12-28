---
id: set-up-contract-environment
title: Set Up Your Environment
whyItMatters: A contract that compiles proves little. A contract with a test that fails when it should proves much more.
action: Create a project, run its tests, then break a condition on purpose. Check that a test fails.
---

You need three things to work comfortably:

1. **The language's tools.** With Aiken, one program creates the project, compiles it and runs the tests.
2. **An editor with the right extension**, to see errors as you type.
3. **Somewhere to try it**, from fastest to most realistic: tests on your computer, a local network, then the Preprod network.

Do most of your work with tests on your computer. They run in seconds, without a wallet or test ADA. Move to Preprod when the logic is right and you want to check the whole journey.

Before moving on, make sure that:

- the sample project compiles;
- its tests pass;
- a deliberate mistake makes one of them fail;
- you have a separate wallet with test ADA, and no real funds in it.
