# Keycrate SDK - Node.js Examples

Simple and full examples for the Keycrate license authentication SDK in Node.js.

| all examples : | [python](https://github.com/keycrate/keycrate-python-example) | [Node.js](https://github.com/keycrate/keycrate-nodejs-example) | [rust](https://github.com/keycrate/keycrate-rust-example) | [c#](https://github.com/keycrate/keycrate-cs-example) | [java](https://github.com/keycrate/keycrate-java-example) | [go](https://github.com/keycrate/keycrate-go-example) | [browser](https://github.com/keycrate/keycrate-browser-javascript-example) |
| -------------- | ------------------------------------------------------------- | -------------------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------- | --------------------------------------------------------- | ----------------------------------------------------- | -------------------------------------------------------------------------- |

## Prerequisites

-   Node.js 14 or higher

## Setup

Install the Keycrate package:

```bash
npm install keycrate
```

Or install all dependencies:

```bash
npm install
```

## Running

```bash
node main.js
```

## Examples

-   **Simple Example** - Basic authentication with license key or username/password, plus registration
-   **Full Example** - Includes HWID detection, detailed error handling, and a post-login menu

## Configuration

Update the app ID in `main.js`:

```javascript
const client = configurate("https://api.keycrate.dev", "YOUR_APP_ID");
```

## Dependencies

-   **keycrate** - Keycrate SDK
