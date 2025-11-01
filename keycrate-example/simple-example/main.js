import { configurate } from "keycrate";
import * as readline from "readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

async function main() {
  console.log("=== Keycrate – Simple Demo ===\n");

  const client = configurate(
    "https://api.keycrate.dev",
    "YOUR_APP_ID"
  );

  const choice = await question(" (1) Authenticate   (2) Register   → ");

  if (choice === "1") {
    const key = await question("License key (or ENTER for username): ");

    let resp;
    if (key.length > 0) {
      resp = await client.authenticate({ license: key });
    } else {
      const username = await question("Username: ");
      const password = await question("Password: ");
      resp = await client.authenticate({ username, password });
    }

    printResult(resp);
  } else if (choice === "2") {
    const lic = await question("License key to bind: ");
    const user = await question("Username: ");
    const pass = await question("Password: ");

    const resp = await client.register({
      license: lic,
      username: user,
      password: pass,
    });

    printResult(resp);
  } else {
    console.log("Invalid choice – exiting.");
  }

  rl.close();
}

function printResult(resp) {
  const ok = resp.success;
  const msg = resp.message;

  const color = ok ? "\x1b[32m" : "\x1b[31m";
  const reset = "\x1b[0m";
  const status = ok ? "SUCCESS" : "FAILED";

  console.log(`\n${color}${status}: ${msg}${reset}`);
}

main().catch(console.error);