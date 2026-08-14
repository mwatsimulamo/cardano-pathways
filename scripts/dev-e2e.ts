import { spawn } from "node:child_process";

process.env.INTERPRET_PROVIDER = "fixture";

const command = process.platform === "win32" ? "npx.cmd" : "npx";
const child = spawn(
  command,
  ["vite", "--host", "127.0.0.1", "--port", "5173", "--strictPort"],
  {
    stdio: "inherit",
    env: process.env,
    shell: process.platform === "win32",
  },
);

child.on("exit", (code) => {
  process.exit(code ?? 0);
});

child.on("error", (error) => {
  console.error(error);
  process.exit(1);
});
