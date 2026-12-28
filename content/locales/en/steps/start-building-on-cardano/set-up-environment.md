---
id: set-up-environment
title: Set Up Your Environment
whyItMatters: Work on a test network from the first minute. Mistakes there cost nothing.
action: Prepare your test wallet and get some test ADA. When the balance appears, your environment is ready.
---

If you already build for the web, you have almost everything: an editor, Git and Node.js. You only need to add a few things:

1. **A wallet just for testing.** Create a new one and switch it to the **Preprod** network.
2. **Test ADA.** Ask the official faucet for some. It is free and has no value.
3. **A library** for your language. The portal's Builder Tools page lists them by language.
4. **A key for a provider**, so that your code can read the blockchain without running a node.

Then start from a template on the developer portal instead of an empty folder. You will have a project that runs, and you can change it bit by bit.

> Never put the recovery phrase of a real wallet in your code or in a configuration file. Keep your provider keys out of Git as well.
