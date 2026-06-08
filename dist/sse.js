import express from "express";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";
import { createServer } from "./server.js";
const app = express();
const preferredPort = Number(process.env.PORT || 3000);
const transports = new Map();
app.get("/sse", async (_req, res) => {
    try {
        const transport = new SSEServerTransport("/messages", res);
        const sessionId = transport.sessionId;
        transports.set(sessionId, transport);
        transport.onclose = () => {
            transports.delete(sessionId);
        };
        const server = createServer();
        await server.connect(transport);
    }
    catch (error) {
        console.error("Failed to establish SSE stream:", error);
        if (!res.headersSent) {
            res.status(500).send("Failed to establish SSE stream");
        }
    }
});
app.post("/messages", express.json(), async (req, res) => {
    const sessionId = typeof req.query.sessionId === "string" ? req.query.sessionId : undefined;
    if (!sessionId) {
        res.status(400).json({ error: "缺少 sessionId" });
        return;
    }
    const transport = transports.get(sessionId);
    if (!transport) {
        res.status(404).json({ error: "未找到对应会话" });
        return;
    }
    try {
        await transport.handlePostMessage(req, res, req.body);
    }
    catch (error) {
        console.error("Failed to handle SSE message:", error);
        if (!res.headersSent) {
            res.status(500).json({ error: "处理消息失败" });
        }
    }
});
function listen(port) {
    return new Promise((resolve, reject) => {
        const server = app.listen(port, () => {
            console.log(`Fund estimate MCP SSE server is listening on http://localhost:${port}/sse`);
            resolve(server);
        });
        server.on("error", (error) => {
            reject(error);
        });
    });
}
async function start() {
    try {
        await listen(preferredPort);
    }
    catch (error) {
        if (error.code !== "EADDRINUSE") {
            throw error;
        }
        const fallbackPort = preferredPort + 1;
        console.warn(`Port ${preferredPort} is in use, retrying on port ${fallbackPort}.`);
        await listen(fallbackPort);
    }
}
start().catch((error) => {
    console.error("Failed to start SSE server:", error);
    process.exit(1);
});
//# sourceMappingURL=sse.js.map