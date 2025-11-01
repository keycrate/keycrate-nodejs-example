import { configurate } from "keycrate";
import * as readline from "readline";
import { execSync } from "child_process";
import * as crypto from "crypto";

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
  console.log("=== Keycrate – Full Demo ===\n");

  // Get real HWID
  const hwid = getHwid();
  console.log(`Your HWID: ${hwid}\n`);

  const client = configurate(
    "https://api.keycrate.dev",
    "YOUR_APP_ID"
  );

  // Login
  const { loggedIn, licenseKey } = await login(client, hwid);
  if (!loggedIn) {
    console.log("\nAccess denied – goodbye.");
    rl.close();
    return;
  }

  console.log("\nWelcome! You have access.\n");

  // Post-login menu
  while (true) {
    const cmd = await question("Type 'register' or 'exit': ");

    if (cmd.toLowerCase() === "exit") {
      console.log("Bye!");
      break;
    } else if (cmd.toLowerCase() === "register") {
      await register(client, licenseKey);
      break;
    } else {
      console.log("Invalid command.");
    }
  }

  rl.close();
}

async function login(client, hwid) {
  console.log("=== Login ===");
  const key = await question(
    "License key (press ENTER for username/password): "
  );

  let resp;

  try {
    if (key.trim().length > 0) {
      resp = await client.authenticate({
        license: key,
        hwid: hwid,
      });
    } else {
      const username = await question("Username: ");
      const password = await question("Password: ");

      if (!username.trim() || !password.trim()) {
        console.log("Both fields required.");
        return { loggedIn: false, licenseKey: null };
      }

      resp = await client.authenticate({
        username,
        password,
        hwid: hwid,
      });
    }
  } catch (err) {
    console.log(`Connection error: ${err.message}`);
    return { loggedIn: false, licenseKey: null };
  }

  if (!resp.success) {
    printError(resp.message, resp.data);
    return { loggedIn: false, licenseKey: null };
  }

  console.log("\nLogin successful!\n");
  return { loggedIn: true, licenseKey: resp.data?.key };
}

async function register(client, license) {
  console.log("\n=== Register Username & Password ===");
  const username = await question("Username: ");
  const password = await question("Password: ");

  if (!username.trim() || !password.trim()) {
    console.log("Can't be empty.");
    return;
  }

  try {
    const resp = await client.register({
      license,
      username,
      password,
    });

    const color = resp.success ? "\x1b[32m" : "\x1b[31m";
    const reset = "\x1b[0m";
    const status = resp.success ? "SUCCESS" : "FAILED";

    console.log(`\n${color}${status}: ${resp.message}${reset}`);
  } catch (err) {
    console.log(`Register failed: ${err.message}`);
  }
}

function printError(msg, data) {
  console.log(`\x1b[31mAuthentication failed: ${msg}\x1b[0m`);

  switch (msg) {
    case "LICENSE_NOT_FOUND":
      console.log("License key not found – double-check it.");
      break;

    case "INVALID_USERNAME_OR_PASSWORD":
      console.log("Wrong username or password.");
      break;

    case "LICENSE_NOT_ACTIVE":
      console.log("License is not active – contact support.");
      break;

    case "DEVICE_ALREADY_REGISTERED_WITH_OTHER_LICENSE":
      console.log("This device is already bound to another license.");
      break;

    case "LICENSE_EXPIRED":
      if (data?.expires_at) {
        const dt = new Date(data.expires_at);
        console.log(
          `License expired on: ${dt.toISOString().replace("T", " ").slice(0, 19)} UTC`
        );
      } else {
        console.log("License has expired.");
      }
      break;

    case "HWID_MISMATCH":
      console.log("HWID does not match the registered device.");
      if (data?.hwid_reset_allowed) {
        if (data.last_hwid_reset_at && data.hwid_reset_cooldown) {
          const lastDt = new Date(data.last_hwid_reset_at);
          const nowDt = new Date();
          const elapsedSeconds = Math.floor((nowDt - lastDt) / 1000);
          const leftSeconds = data.hwid_reset_cooldown - elapsedSeconds;

          if (leftSeconds > 0) {
            console.log(`Reset available in ${leftSeconds} seconds.`);
          } else {
            console.log("HWID reset is now available.");
          }
        } else {
          console.log("Try resetting HWID.");
        }
      } else {
        console.log("HWID reset not allowed.");
      }
      break;

    default:
      console.log(`Unexpected error: ${msg}. Contact support.`);
      break;
  }
}

function getHwid() {
  try {
    if (process.platform === "win32") {
      return getHwidWindows();
    } else if (process.platform === "darwin") {
      return getHwidMac();
    } else if (process.platform === "linux") {
      return getHwidLinux();
    }
  } catch (err) {
    console.error("Error getting HWID:", err);
  }

  return "unsupported-platform";
}

function getHwidWindows() {
  const parts = [];

  try {
    const cpuId = execSync(
      "wmic cpu get ProcessorId /format:list",
      { encoding: "utf8" }
    )
      .split("\n")
      .find((line) => line.startsWith("ProcessorId="))
      ?.replace("ProcessorId=", "")
      .trim();
    if (cpuId) parts.push(cpuId);
  } catch (e) {}

  try {
    const biosSerial = execSync(
      "wmic bios get SerialNumber /format:list",
      { encoding: "utf8" }
    )
      .split("\n")
      .find((line) => line.startsWith("SerialNumber="))
      ?.replace("SerialNumber=", "")
      .trim();
    if (biosSerial) parts.push(biosSerial);
  } catch (e) {}



  const combined = parts.join("|");
  const hash = crypto.createHash("sha256").update(combined).digest("hex");
  return hash.substring(0, 16);
}

function getHwidMac() {
  const parts = [];

  try {
    const serialNumber = execSync("system_profiler SPHardwareDataType", {
      encoding: "utf8",
    })
      .split("\n")
      .find((line) => line.includes("Serial Number"))
      ?.split(":")
      .pop()
      ?.trim();
    if (serialNumber) parts.push(serialNumber);
  } catch (e) {}

  const combined = parts.join("|");
  const hash = crypto.createHash("sha256").update(combined).digest("hex");
  return hash.substring(0, 16);
}

function getHwidLinux() {
  const parts = [];

  try {
    const machineId = execSync("cat /etc/machine-id", {
      encoding: "utf8",
    }).trim();
    if (machineId) parts.push(machineId);
  } catch (e) {}

  try {
    const cpuInfo = execSync("cat /proc/cpuinfo | grep -i serial", {
      encoding: "utf8",
    }).trim();
    if (cpuInfo) parts.push(cpuInfo);
  } catch (e) {}

  const combined = parts.join("|");
  const hash = crypto.createHash("sha256").update(combined).digest("hex");
  return hash.substring(0, 16);
}

main().catch(console.error);