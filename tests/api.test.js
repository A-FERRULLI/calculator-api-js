const http = require("http");  
const { requestHandler } = require("../src/server");  
const { request } = require("./helpers/http");

describe("API /calculate", () => {  
  let server;

  beforeAll((done) => {  
    server = http.createServer(requestHandler);  
    server.listen(0, "127.0.0.1", done); // random free port assigned by OS
  });

  afterAll((done) => {  
    server.close(done);  
  });

  describe("Performance", () => {
    it("should respond in less than 100ms for a valid request", async () => {
      const { duration } = await request(server, "/calculate?operation=add&a=1&b=2");  
      expect(duration).toBeLessThan(100);
    });

    it("should respond in less than 100ms for an error 400 request", async () => {
      const { duration } = await request(server, "/calculate?operation=add&a=abc&b=2");  
      expect(duration).toBeLessThan(100);
    });
  });

  describe("Response Headers", () => {
    it("should return correct headers on 200 response", async () => {
      const { status, headers } = await request(server, "/calculate?operation=add&a=1&b=2");
      expect(status).toBe(200);
      expect(headers["content-type"]).toBe("application/json; charset=utf-8");
      expect(headers["access-control-allow-origin"]).toBe("*");
    });

    it("should return correct headers on 400 response", async () => {
      const { status, headers } = await request(server, "/calculate?operation=add&a=abc&b=2");
      expect(status).toBe(400);
      expect(headers["content-type"]).toBe("application/json; charset=utf-8");
      expect(headers["access-control-allow-origin"]).toBe("*");
    });

    it("should return correct headers on 404 response", async () => {
      const { status, headers } = await request(server, "/unknown");
      expect(status).toBe(404);
      expect(headers["content-type"]).toBe("application/json; charset=utf-8");
      expect(headers["access-control-allow-origin"]).toBe("*");
    });
  });

  describe("OPTIONS /calculate — preflight CORS", () => {
    it("should respond with 204, no body, and proper CORS headers", async () => {
      const { status, headers, body } = await request(server, "/calculate", "OPTIONS");  
      expect(status).toBe(204);  
      expect(body).toBeNull();
      expect(headers["access-control-allow-origin"]).toBe("*");
      expect(headers["access-control-allow-methods"]).toContain("GET");
    });
  });

  describe("GET /calculate — nominal cases", () => {
    it.each`
      operation     | a     | b     | expected
      ${"add"}      | ${2}  | ${3}  | ${5}
      ${"subtract"} | ${10} | ${4}  | ${6}
      ${"multiply"} | ${6}  | ${7}  | ${42}
      ${"divide"}   | ${20} | ${5}  | ${4}
      ${"add"}      | ${-5} | ${-3} | ${-8}
      ${"subtract"} | ${-5} | ${-3} | ${-2}
      ${"multiply"} | ${-3} | ${-4} | ${12}
      ${"divide"}   | ${-10}| ${-2} | ${5}
    `("should return $expected for $operation with a=$a and b=$b", async ({ operation, a, b, expected }) => {
      const { status, body } = await request(server, `/calculate?operation=${operation}&a=${a}&b=${b}`);
      expect(status).toBe(200);
      expect(body).toMatchObject({ operation, a, b, result: expected });
    });

    it("should support decimal division (10 / 3 ≈ 3.333)", async () => {
      const { status, body } = await request(server, "/calculate?operation=divide&a=10&b=3");
      expect(status).toBe(200);
      expect(body.operation).toBe("divide");
      expect(body.a).toBe(10);
      expect(body.b).toBe(3);
      expect(body.result).toBeCloseTo(3.333, 3);
    });

    it("should support decimals in query string (1.5 + 2.5 = 4)", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=1.5&b=2.5");
      expect(status).toBe(200);
      expect(body).toMatchObject({ operation: "add", a: 1.5, b: 2.5, result: 4 });
    });

    it("should verify JSON contract for 200 response (multiply 3 * 4)", async () => {
      const { status, body } = await request(server, "/calculate?operation=multiply&a=3&b=4");
      expect(status).toBe(200);
      expect(body).toHaveProperty("operation");
      expect(body).toHaveProperty("a");
      expect(body).toHaveProperty("b");
      expect(body).toHaveProperty("result");
      expect(body).not.toHaveProperty("error");
    });
  });

  describe("Method not allowed", () => {
    it("should respond with 405 and Allow header when sending POST", async () => {
      const { status, headers, body } = await request(server, "/calculate", "POST");
      expect(status).toBe(405);
      expect(body).toHaveProperty("error");
      expect(headers["allow"]).toContain("GET");
    });

    it("should respond with 405 when sending PUT", async () => {
      const { status } = await request(server, "/calculate", "PUT");
      expect(status).toBe(405);
    });
  });

  describe("GET /calculate — 400 errors", () => {
    it("should fail when b is missing", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Paramètres attendus/);
    });

    it("should fail when a is missing", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&b=2");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Paramètres attendus/);
    });

    it("should fail when a is non-numeric", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=abc&b=3");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("should fail when b is non-numeric", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=3&b=abc");
      expect(status).toBe(400);
      expect(body.error).toMatch(/doivent être des nombres/);
    });

    it("should fail with exact message when dividing by zero", async () => {
      const { status, body } = await request(server, "/calculate?operation=divide&a=10&b=0");
      expect(status).toBe(400);
      expect(body.error).toBe("Division par zéro impossible.");
    });

    it("should fail when operation is unknown", async () => {
      const { status, body } = await request(server, "/calculate?operation=modulo&a=10&b=3");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Opération inconnue/);
    });

    it("should fail when operation is missing", async () => {
      const { status, body } = await request(server, "/calculate?a=5&b=3");
      expect(status).toBe(400);
      expect(body.error).toMatch(/Paramètres attendus/);
    });

    it("should verify JSON contract for 400 response (missing parameter)", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=2");
      expect(status).toBe(400);
      expect(body).toHaveProperty("error");
      expect(body).not.toHaveProperty("result");
    });
  });

  describe("GET — other routes", () => {
    it("should respond with 404 and exact error on unknown route", async () => {
      const { status, body } = await request(server, "/unknown");
      expect(status).toBe(404);
      expect(body.error).toBe("Route introuvable.");
    });

    it("should respond with 404 and error on root path", async () => {
      const { status, body } = await request(server, "/");
      expect(status).toBe(404);
      expect(body).toHaveProperty("error");
    });

    it("should respond with 404 and error on trailing slash path", async () => {
      const { status, body } = await request(server, "/calculate/");
      expect(status).toBe(404);
      expect(body).toHaveProperty("error");
    });
  });

  describe("Edge cases", () => {
    it("should handle very large values resulting in Infinity (null in JSON)", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=1e308&b=1e308");
      expect(status).toBe(200);
      expect(body.result === null || body.result === Infinity || body.result === "Infinity").toBe(true);
    });

    it("should coerce a=-0 to 0", async () => {
      const { status, body } = await request(server, "/calculate?operation=add&a=-0&b=5");
      expect(status).toBe(200);
      expect(body.result).toBe(5);
      expect(body.a).toBe(0);
    });
  });
});
