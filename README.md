# fund-estimate-mcp

一个基于 Node.js + TypeScript 的 MCP 服务，用来根据基金代码查询基金估值。

上游接口：`http://fundgz.1234567.com.cn/js/<基金代码>.js`

## 功能

- 单基金查询：`get_fund_estimate`
- 批量基金查询：`get_fund_estimates`
- 同时支持 **stdio** 和 **SSE** 两种 transport

返回核心字段：

- `code`
- `name`
- `netValue`
- `estimatedNetValue`
- `estimatedChangeRate`
- `estimateTime`

## 安装

```bash
npm install
```

## 本地开发

### 启动 stdio 版本

```bash
npm run dev:stdio
```

### 启动 SSE 版本

```bash
npm run dev:sse
```

默认监听：`http://localhost:3000/sse`

如果默认端口被占用，服务会自动尝试 `3001`。

也可以通过环境变量指定端口：

```bash
PORT=3011 npm run dev:sse
```

## 构建

```bash
npm run build
```

## 生产启动

### stdio

```bash
npm run start:stdio
```

### SSE

```bash
npm run start:sse
```

也可以指定端口：

```bash
PORT=3011 npm run start:sse
```

如果你指定的端口已被占用，服务会自动尝试下一个端口，例如 `3012`。

## MCP 工具说明

### 1. get_fund_estimate

输入：

```json
{
  "code": "110022"
}
```

输出示例：

```json
{
  "code": "110022",
  "name": "易方达消费行业股票",
  "netValue": "2.8270",
  "estimatedNetValue": "2.7933",
  "estimatedChangeRate": "-1.19",
  "estimateTime": "2026-06-08 13:15"
}
```

### 2. get_fund_estimates

输入：

```json
{
  "codes": ["110022", "161725", "000001"]
}
```

输出示例：

```json
{
  "results": [
    {
      "code": "110022",
      "name": "易方达消费行业股票",
      "netValue": "2.8270",
      "estimatedNetValue": "2.7933",
      "estimatedChangeRate": "-1.19",
      "estimateTime": "2026-06-08 13:15"
    },
    {
      "code": "000001",
      "error": "上游接口返回为空"
    }
  ]
}
```

## Claude Desktop 的 stdio 配置示例

```json
{
  "mcpServers": {
    "fund-estimate": {
      "command": "node",
      "args": ["/absolute/path/to/fund-estimate-mcp/dist/stdio.js"]
    }
  }
}
```

开发态也可以直接用 `tsx`：

```json
{
  "mcpServers": {
    "fund-estimate": {
      "command": "npx",
      "args": ["tsx", "/absolute/path/to/fund-estimate-mcp/src/stdio.ts"]
    }
  }
}
```

## SSE 使用说明

1. 启动服务：`npm run start:sse`
2. SSE 入口：`GET /sse`
3. 消息入口：`POST /messages?sessionId=...`

## 注意事项

- 只接受 6 位数字基金代码。
- 批量查询时，单个代码失败不会影响其他代码返回。
- 上游接口返回的是 JS 包装内容，服务内部会安全解析，不使用 `eval`。
