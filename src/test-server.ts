// test-server.ts
const server = Bun.serve({
  port: 3000,
  async fetch(req) {
    const url = new URL(req.url);
    console.log(`${req.method} ${url.pathname}`);
    
    if (req.method === "POST" && url.pathname === "/signup") {
      return new Response(JSON.stringify({ message: "Signup works!" }), {
        status: 200,
        headers: { "Content-Type": "application/json" }
      });
    }
    
    return new Response("Not Found", { status: 404 });
  }
});

console.log("Test server running on http://localhost:3000");