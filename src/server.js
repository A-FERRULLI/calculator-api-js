const http = require("http");
const url = require("url");
const Calculator = require("./calculator");

const PORT = process.env.PORT || 3000;
const calculator = new Calculator();

/**
 * Main request handler for the calculator API.
 * @param {http.IncomingMessage} req - HTTP request object
 * @param {http.ServerResponse} res - HTTP response object
 */
function requestHandler(req, res) {
  // 1. Position CORS headers on all responses.
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization");

  // 2. If OPTIONS method -> respond 204 empty and stop.
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }

  // 3. If method != GET -> respond 405 with the Allow header.
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET, OPTIONS");
    res.statusCode = 405;
    res.end(JSON.stringify({ error: "Méthode non autorisée. Utiliser GET." }));
    return;
  }

  // Parse url path and query parameters.
  const parsedUrl = url.parse(req.url, true);

  // 4. If pathname != /calculate -> respond 404.
  if (parsedUrl.pathname !== "/calculate") {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: "Route introuvable." }));
    return;
  }

  const query = parsedUrl.query;

  // 5. If operation, a or b are absent from the query string -> respond 400.
  if (
    query.operation === undefined || query.operation === "" ||
    query.a === undefined || query.a === "" ||
    query.b === undefined || query.b === ""
  ) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: "Paramètres attendus : operation, a, b" }));
    return;
  }

  // 6. Convert a and b to Number; if NaN -> respond 400.
  let aVal = Number(query.a);
  let bVal = Number(query.b);

  if (Number.isNaN(aVal) || Number.isNaN(bVal)) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: "Les paramètres a et b doivent être des nombres." }));
    return;
  }

  // Handle JS representation of -0 to ensure body.a and body.b equal 0 in responses.
  if (aVal === 0) aVal = 0;
  if (bVal === 0) bVal = 0;

  const operation = query.operation;

  // 8. If operation is unknown -> respond 400.
  const allowedOperations = ["add", "subtract", "multiply", "divide"];
  if (!allowedOperations.includes(operation)) {
    res.statusCode = 400;
    res.end(JSON.stringify({ error: "Opération inconnue. Utiliser : add, subtract, multiply, divide" }));
    return;
  }

  // 7. Execute the operation via Calculator in a try/catch block.
  try {
    const result = calculator[operation](aVal, bVal);
    const finalResult = result === 0 ? 0 : result;

    // 9. Respond 200 with JSON payload.
    res.statusCode = 200;
    res.end(JSON.stringify({
      operation,
      a: aVal,
      b: bVal,
      result: finalResult
    }));
  } catch (error) {
    // Catch division by zero or any other execution errors.
    res.statusCode = 400;
    res.end(JSON.stringify({ error: error.message }));
  }
}

const server = http.createServer(requestHandler);

/* istanbul ignore next */
if (require.main === module) {
  server.listen(PORT, () => {
    console.log(`Serveur démarré sur http://localhost:${PORT}`);
  });
}

module.exports = { requestHandler, server };
