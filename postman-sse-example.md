# Postman 对接 SSE MCP 完整示例

本文档说明如何使用 Postman 对接当前项目提供的 SSE 版 MCP 服务，并完成初始化、列出工具、调用基金估值工具的全过程。

## 1. 启动服务

先进入项目目录：

```bash
cd /Users/dusiyuan/Documents/mcp/my
```

构建项目：

```bash
npm run build
```

启动 SSE 服务：

```bash
npm run start:sse
```

如果默认端口 `3000` 被占用，服务会自动尝试 `3001`。

如果你手动指定端口，例如：

```bash
PORT=3011 npm run start:sse
```

当 `3011` 被占用时，服务会自动尝试 `3012`。

启动成功后，终端会输出实际监听地址，例如：

```text
Fund estimate MCP SSE server is listening on http://localhost:3001/sse
```

下面示例默认使用：

```text
http://localhost:3001
```

## 2. 在 Postman 建立 SSE 连接

### 新建第一个请求

- Method: `GET`
- URL:

```text
http://localhost:3001/sse
```

### Headers

建议添加：

```text
Accept: text/event-stream
```

### 发送请求

点击 `Send`。

### 预期响应

你会看到类似内容：

```text
event: endpoint
data: /messages?sessionId=565de2ba-1331-4aba-9333-18a274839cac
```

这里最重要的是 `sessionId`。

假设拿到的是：

```text
565de2ba-1331-4aba-9333-18a274839cac
```

那么后续发送 MCP 消息时要使用：

```text
http://localhost:3001/messages?sessionId=565de2ba-1331-4aba-9333-18a274839cac
```

> 注意：这个 `GET /sse` 请求页签不要关闭，SSE 连接需要保持打开。

## 3. 在 Postman 新建 POST 消息请求

### 新建第二个请求

- Method: `POST`
- URL:

```text
http://localhost:3001/messages?sessionId=565de2ba-1331-4aba-9333-18a274839cac
```

### Headers

添加：

```text
Content-Type: application/json
Accept: application/json
```

### Body 设置

选择：

- `raw`
- `JSON`

## 4. 发送 initialize

这是 MCP 会话建立后的第一条请求。

### 请求体

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": {},
    "clientInfo": {
      "name": "postman",
      "version": "1.0.0"
    }
  }
}
```

### 预期结果

会返回一个 JSON 响应，通常包含：

- `protocolVersion`
- `serverInfo`
- `capabilities`

示例：

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "protocolVersion": "2024-11-05",
    "capabilities": {
      "tools": {}
    },
    "serverInfo": {
      "name": "fund-estimate-mcp",
      "version": "1.0.0"
    }
  }
}
```

## 5. 发送 notifications/initialized

初始化完成后，再发送一个通知。

### 请求体

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/initialized"
}
```

这个通知通常没有明显返回内容。

## 6. 获取工具列表

### 请求体

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/list",
  "params": {}
}
```

### 预期结果

你应当能看到两个工具：

- `get_fund_estimate`
- `get_fund_estimates`

示例：

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "tools": [
      {
        "name": "get_fund_estimate",
        "description": "根据基金代码查询单只基金的估值信息"
      },
      {
        "name": "get_fund_estimates",
        "description": "批量查询多只基金的估值信息"
      }
    ]
  }
}
```

## 7. 调用单基金查询工具

### 请求体

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "get_fund_estimate",
    "arguments": {
      "code": "110022"
    }
  }
}
```

### 预期结果

你会收到类似响应：

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "result": {
    "content": [
      {
        "type": "text",
        "text": "{\n  \"code\": \"110022\",\n  \"name\": \"易方达消费行业股票\",\n  \"netValue\": \"2.8270\",\n  \"estimatedNetValue\": \"2.7847\",\n  \"estimatedChangeRate\": \"-1.50\",\n  \"estimateTime\": \"2026-06-08 13:47\"\n}"
      }
    ],
    "structuredContent": {
      "code": "110022",
      "name": "易方达消费行业股票",
      "netValue": "2.8270",
      "estimatedNetValue": "2.7847",
      "estimatedChangeRate": "-1.50",
      "estimateTime": "2026-06-08 13:47"
    }
  }
}
```

实际使用时，通常优先看 `structuredContent`。

## 8. 调用批量查询工具

### 请求体

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tools/call",
  "params": {
    "name": "get_fund_estimates",
    "arguments": {
      "codes": ["110022", "000001", "abc"]
    }
  }
}
```

### 预期结果

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "result": {
    "structuredContent": {
      "results": [
        {
          "code": "110022",
          "name": "易方达消费行业股票",
          "netValue": "2.8270",
          "estimatedNetValue": "2.7847",
          "estimatedChangeRate": "-1.50",
          "estimateTime": "2026-06-08 13:47"
        },
        {
          "code": "000001",
          "name": "华夏成长混合",
          "netValue": "1.2760",
          "estimatedNetValue": "1.2351",
          "estimatedChangeRate": "-3.20",
          "estimateTime": "2026-06-08 13:50"
        },
        {
          "code": "abc",
          "error": "基金代码必须是 6 位数字"
        }
      ]
    }
  }
}
```

## 9. 推荐调用顺序

在 Postman 中按下面顺序操作：

1. `GET http://localhost:3001/sse`
2. 从 SSE 响应中提取 `sessionId`
3. `POST /messages?sessionId=...` 发送 `initialize`
4. `POST /messages?sessionId=...` 发送 `notifications/initialized`
5. `POST /messages?sessionId=...` 发送 `tools/list`
6. `POST /messages?sessionId=...` 发送 `tools/call`
7. 后续继续使用同一个 `sessionId` 调用其他工具

## 10. 可直接复制的请求体

### initialize

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": "2024-11-05",
    "capabilities": {},
    "clientInfo": {
      "name": "postman",
      "version": "1.0.0"
    }
  }
}
```

### notifications/initialized

```json
{
  "jsonrpc": "2.0",
  "method": "notifications/initialized"
}
```

### tools/list

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/list",
  "params": {}
}
```

### 单基金查询

```json
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "tools/call",
  "params": {
    "name": "get_fund_estimate",
    "arguments": {
      "code": "110022"
    }
  }
}
```

### 批量基金查询

```json
{
  "jsonrpc": "2.0",
  "id": 4,
  "method": "tools/call",
  "params": {
    "name": "get_fund_estimates",
    "arguments": {
      "codes": ["110022", "000001", "abc"]
    }
  }
}
```

## 11. 常见问题

### 1）Missing sessionId parameter

说明你发 POST 请求时没有带：

```text
?sessionId=xxxx
```

### 2）Session not found

通常表示：

- `GET /sse` 的连接已经断开
- `sessionId` 填错了
- 建立了新的 SSE 连接，但仍在使用旧的 `sessionId`

### 3）404 Not Found

请确认：

- 建立连接用的是 `GET /sse`
- 发送消息用的是 `POST /messages?sessionId=...`

不要把两个地址用反了。

### 4）初始化失败

优先确认 `initialize` 中的协议版本使用的是：

```json
"protocolVersion": "2024-11-05"
```

因为当前实现使用的是兼容旧式 HTTP + SSE 的 transport。

## 12. 推荐的 Postman 使用方式

建议在 Postman 中准备多个页签：

- Tab 1：`GET /sse`，保持连接不断开
- Tab 2：`POST /messages?sessionId=...` 发送 `initialize`
- Tab 3：`POST /messages?sessionId=...` 发送 `tools/list`
- Tab 4：`POST /messages?sessionId=...` 发送 `tools/call`

这样最方便调试和排查问题。
