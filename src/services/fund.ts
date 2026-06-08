export interface FundEstimate {
  code: string;
  name: string;
  netValue: string;
  estimatedNetValue: string;
  estimatedChangeRate: string;
  estimateTime: string;
}

export interface FundEstimateResult extends Partial<FundEstimate> {
  code: string;
  error?: string;
}

interface UpstreamFundEstimate {
  fundcode?: string;
  name?: string;
  dwjz?: string;
  gsz?: string;
  gszzl?: string;
  gztime?: string;
}

const FUND_CODE_PATTERN = /^\d{6}$/;
const FUND_API_BASE = "http://fundgz.1234567.com.cn/js";

function validateFundCode(code: string): string {
  const normalizedCode = code.trim();

  if (!FUND_CODE_PATTERN.test(normalizedCode)) {
    throw new Error("基金代码必须是 6 位数字");
  }

  return normalizedCode;
}

function parseWrappedResponse(rawText: string): UpstreamFundEstimate {
  const trimmed = rawText.trim();
  const match = trimmed.match(/^jsonpgz\((.*)\);?$/s);

  if (!match) {
    throw new Error("上游响应格式不正确");
  }

  try {
    return JSON.parse(match[1]) as UpstreamFundEstimate;
  } catch {
    throw new Error("上游响应解析失败");
  }
}

function mapEstimate(payload: UpstreamFundEstimate, fallbackCode: string): FundEstimate {
  if (!payload.fundcode || !payload.name || !payload.dwjz || !payload.gsz || !payload.gszzl || !payload.gztime) {
    throw new Error("上游返回缺少必要字段");
  }

  return {
    code: payload.fundcode || fallbackCode,
    name: payload.name,
    netValue: payload.dwjz,
    estimatedNetValue: payload.gsz,
    estimatedChangeRate: payload.gszzl,
    estimateTime: payload.gztime,
  };
}

export async function getFundEstimate(code: string): Promise<FundEstimate> {
  const normalizedCode = validateFundCode(code);

  let response: Response;
  try {
    response = await fetch(`${FUND_API_BASE}/${normalizedCode}.js`);
  } catch {
    throw new Error("请求上游接口失败");
  }

  if (!response.ok) {
    throw new Error(`上游接口返回异常状态: ${response.status}`);
  }

  const rawText = await response.text();
  if (!rawText.trim()) {
    throw new Error("上游接口返回为空");
  }

  const payload = parseWrappedResponse(rawText);
  return mapEstimate(payload, normalizedCode);
}

export async function getFundEstimates(codes: string[]): Promise<FundEstimateResult[]> {
  const normalizedCodes = codes.map((code) => code.trim()).filter(Boolean);

  if (normalizedCodes.length === 0) {
    throw new Error("至少需要传入一个基金代码");
  }

  return Promise.all(
    normalizedCodes.map(async (code) => {
      try {
        return await getFundEstimate(code);
      } catch (error) {
        return {
          code,
          error: error instanceof Error ? error.message : "查询失败",
        } satisfies FundEstimateResult;
      }
    }),
  );
}
