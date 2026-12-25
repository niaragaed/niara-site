// A real @solana/web3.js Connection over HTTP, against a mock on 127.0.0.1.
// web3.js 1.x asks for jayson 4; package.json "overrides" gives it jayson 5.
import { createServer, type Server } from "node:http";
import type { AddressInfo } from "node:net";
import { createRequire } from "node:module";
import { Connection, SolanaJSONRPCError } from "@solana/web3.js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

type RpcRequest = { jsonrpc: string; id: string; method: string; params?: unknown[] };

const BLOCKHASH = "EkSnNWid2cvwEVnVx9aBqawnmiCNiDgp3gUdkDPTKN1N";
const received: RpcRequest[] = [];
let server: Server;
let connection: Connection;

beforeAll(async () => {
  server = createServer(async (req, res) => {
    let body = "";
    for await (const chunk of req) body += chunk;
    const request = JSON.parse(body) as RpcRequest;
    received.push(request);
    const reply =
      request.method === "getLatestBlockhash"
        ? { result: { context: { slot: 7 }, value: { blockhash: BLOCKHASH, lastValidBlockHeight: 150 } } }
        : { error: { code: -32602, message: "Invalid param: mock" } };
    res.setHeader("content-type", "application/json");
    res.end(JSON.stringify({ jsonrpc: "2.0", id: request.id, ...reply }));
  });
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  connection = new Connection(`http://127.0.0.1:${(server.address() as AddressInfo).port}`, "confirmed");
});

afterAll(() => new Promise((resolve) => server.close(resolve)));

describe("@solana/web3.js over jayson 5", () => {
  it("web3.js resolves jayson 5", () => {
    const fromWeb3 = createRequire(createRequire(import.meta.url).resolve("@solana/web3.js"));
    expect((fromWeb3("jayson/package.json") as { version: string }).version).toMatch(/^5\./);
  });

  it("returns a successful result", async () => {
    expect(await connection.getLatestBlockhash("confirmed")).toEqual({ blockhash: BLOCKHASH, lastValidBlockHeight: 150 });
    const request = received.at(-1);
    expect(request).toMatchObject({ jsonrpc: "2.0", method: "getLatestBlockhash", params: [{ commitment: "confirmed" }] });
    expect(typeof request?.id).toBe("string");
  });

  it("turns a JSON-RPC error into SolanaJSONRPCError with its code", async () => {
    const error = await connection.getGenesisHash().then(
      () => null,
      (e: unknown) => e,
    );
    expect(received.at(-1)?.method).toBe("getGenesisHash");
    expect(error).toBeInstanceOf(SolanaJSONRPCError);
    expect(error).toMatchObject({ code: -32602, message: expect.stringContaining("Invalid param: mock") });
  });
});
