import fastify from "fastify";
import cors from "@fastify/cors";
import fastifyStatic from "@fastify/static";
import * as path from "path";
import * as url from "url";
import { products } from "./products.js";

const __filename = url.fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.API_PORT || process.env.PORT || 3_000);
const app = fastify({ logger: true });

app.register(cors, {
  origin: "*",
  methods: ["GET", "POST", "PATCH", "PUT", "DELETE"],
  credentials: true,
});

app.register(fastifyStatic, {
  root: path.join(__dirname, "..", "public"),
  prefix: "/public/",
});

app.get("/", () => {
  return {
    ok: true,
  };
});

app.get("/products", () => {
  return products;
});

app.get("/chars", () => {
  return ["A", "B", "C", "D", "E", "F", "G"];
});

const start = async () => {
  for (let port = PORT; port < PORT + 20; port++) {
    try {
      await app.listen({ port });
      return;
    } catch (error) {
      if (error?.code !== "EADDRINUSE") {
        throw error;
      }
    }
  }

  throw new Error(`No free port found in range ${PORT}-${PORT + 19}`);
};

await start();
