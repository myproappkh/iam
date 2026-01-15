import { createUser, findUserByUsername, assignRole, listUsers } from "./users";
import { verifyPassword, generateToken } from "./auth";

const PORT = parseInt(process.env.PORT || "3000");

const server = Bun.serve({
  port: PORT,
  async fetch(req) {
    const url = new URL(req.url);
    
    console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${url.pathname}`);
    
    let body: any = {};
    if (req.method === "POST" || req.method === "PUT") {
      try {
        const contentType = req.headers.get("content-type") || "";
        if (contentType.includes("application/json")) {
          body = await req.json();
        }
      } catch (error) {
        console.log("Error parsing JSON:", error);
      }
    }
    
    // Signup endpoint
    if (req.method === "POST" && url.pathname === "/signup") {
      console.log("Signup request for user:", body.username);
      
      // ពិនិត្យមើលថាមាន username និង password
      if (!body.username || !body.password) {
        return new Response(
          JSON.stringify({ error: "Username and password are required" }),
          {
            status: 400,
            headers: { 
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*" 
            }
          }
        );
      }
      
      // បង្កើតអ្នកប្រើប្រាស់
      const user = createUser(body.username, body.password, body.roles || []);
      
      return new Response(
        JSON.stringify({ 
          success: true,
          message: "User created successfully",
          user: { 
            id: user.id, 
            username: user.username, 
            roles: user.roles 
          }
        }),
        { 
          status: 200,
          headers: { 
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    }
    
    // Login endpoint
    if (req.method === "POST" && url.pathname === "/login") {
      console.log("Login request for user:", body.username);
      
      if (!body.username || !body.password) {
        return new Response(
          JSON.stringify({ error: "Username and password are required" }),
          {
            status: 400,
            headers: { 
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*" 
            }
          }
        );
      }
      
      const user = findUserByUsername(body.username);
      if (!user || !verifyPassword(body.password, user.passwordHash)) {
        return new Response(
          JSON.stringify({ error: "Invalid username or password" }),
          {
            status: 401,
            headers: { 
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*" 
            }
          }
        );
      }
      
      const token = generateToken(user);
      
      return new Response(
        JSON.stringify({ 
          success: true,
          message: "Login successful",
          token: token,
          user: {
            id: user.id,
            username: user.username,
            roles: user.roles
          }
        }),
        {
          status: 200,
          headers: { 
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    }
    
    // Assign role endpoint
    if (req.method === "POST" && url.pathname === "/assign-role") {
      console.log("Assign role request:", body);
      
      if (!body.username || !body.role) {
        return new Response(
          JSON.stringify({ error: "Username and role are required" }),
          {
            status: 400,
            headers: { 
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*" 
            }
          }
        );
      }
      
      const user = assignRole(body.username, body.role);
      
      if (!user) {
        return new Response(
          JSON.stringify({ error: "User not found" }),
          {
            status: 404,
            headers: { 
              "Content-Type": "application/json",
              "Access-Control-Allow-Origin": "*" 
            }
          }
        );
      }
      
      return new Response(
        JSON.stringify({ 
          success: true,
          message: "Role assigned successfully",
          user: {
            id: user.id,
            username: user.username,
            roles: user.roles
          }
        }),
        {
          status: 200,
          headers: { 
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    }
    
    // List users endpoint
    if (req.method === "GET" && url.pathname === "/users") {
      console.log("List users request");
      
      const users = listUsers();
      
      return new Response(
        JSON.stringify({ 
          success: true,
          count: users.length,
          users: users
        }),
        {
          status: 200,
          headers: { 
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    }
    
    // Home/root endpoint
    if (req.method === "GET" && url.pathname === "/") {
      return new Response(
        JSON.stringify({
          message: "IAM Bun Server API",
          version: "1.0.0",
          endpoints: [
            "POST /signup - Create new user",
            "POST /login - Login and get JWT token",
            "POST /assign-role - Assign role to user",
            "GET /users - List all users"
          ],
          documentation: "Send JSON requests with appropriate headers"
        }),
        {
          status: 200,
          headers: { 
            "Content-Type": "application/json",
            "Access-Control-Allow-Origin": "*"
          }
        }
      );
    }
    
    // Handle CORS preflight requests
    if (req.method === "OPTIONS") {
      return new Response(null, {
        headers: {
          "Access-Control-Allow-Origin": "*",
          "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          "Access-Control-Max-Age": "86400"
        }
      });
    }
    
    // 404 - Not Found
    return new Response(
      JSON.stringify({ 
        error: "Not Found",
        message: `Endpoint ${url.pathname} not found`,
        availableEndpoints: ["/", "/signup", "/login", "/assign-role", "/users"]
      }),
      { 
        status: 404,
        headers: { 
          "Content-Type": "application/json",
          "Access-Control-Allow-Origin": "*"
        }
      }
    );
  }
});

console.log(`✅ IAM Bun server running on http://localhost:${PORT}`);
console.log(`📝 Documentation available at http://localhost:${PORT}`);