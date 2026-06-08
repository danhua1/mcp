import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { getFundEstimate, getFundEstimates } from "./services/fund.js";
const singleFundInputSchema = {
    code: z.string().describe("6 位基金代码，例如 110022"),
};
const multipleFundsInputSchema = {
    codes: z.array(z.string()).min(1).describe("基金代码数组，例如 [\"110022\", \"161725\"]"),
};
const fundEstimateOutputSchema = {
    code: z.string(),
    name: z.string(),
    netValue: z.string(),
    estimatedNetValue: z.string(),
    estimatedChangeRate: z.string(),
    estimateTime: z.string(),
};
const fundEstimateResultSchema = {
    code: z.string(),
    name: z.string().optional(),
    netValue: z.string().optional(),
    estimatedNetValue: z.string().optional(),
    estimatedChangeRate: z.string().optional(),
    estimateTime: z.string().optional(),
    error: z.string().optional(),
};
function toTextContent(data) {
    return {
        content: [
            {
                type: "text",
                text: JSON.stringify(data, null, 2),
            },
        ],
    };
}
export function createServer() {
    const server = new McpServer({
        name: "fund-estimate-mcp",
        version: "1.0.0",
    });
    server.registerTool("get_fund_estimate", {
        description: "根据基金代码查询单只基金的估值信息",
        inputSchema: singleFundInputSchema,
        outputSchema: fundEstimateOutputSchema,
    }, async ({ code }) => {
        const estimate = await getFundEstimate(code);
        const structuredContent = { ...estimate };
        return {
            ...toTextContent(structuredContent),
            structuredContent,
        };
    });
    server.registerTool("get_fund_estimates", {
        description: "批量查询多只基金的估值信息",
        inputSchema: multipleFundsInputSchema,
        outputSchema: {
            results: z.array(z.object(fundEstimateResultSchema)),
        },
    }, async ({ codes }) => {
        const results = await getFundEstimates(codes);
        const payload = { results };
        return {
            ...toTextContent(payload),
            structuredContent: payload,
        };
    });
    return server;
}
//# sourceMappingURL=server.js.map