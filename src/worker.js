const AUTHER = "ZetaWave";
const QQ = "3809026566";

// UTF8 Encode --tout
function utf8EncodeRaw(text) {
  const buf = [];
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    if (cp <= 0x7F) {
      buf.push(cp);
    } else if (cp <= 0x7FF) {
      buf.push(0xC0 | (cp >> 6), 0x80 | (cp & 0x3F));
    } else if (cp <= 0xFFFF) {
      buf.push(0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F));
    } else if (cp <= 0x10FFFF) {
      buf.push(0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 0x3F), 0x80 | ((cp >> 6) & 0x3F), 0x80 | (cp & 0x3F));
    } else {
      throw new Error(`字符码点${cp}超出Unicode范围`);
    }
  }
  return buf.map(n => n.toString(16).padStart(2, '0').toUpperCase()).join(" ");
}

// UTF8 Decode --tin
function utf8DecodeRaw(hexStr) {
  const clean = hexStr.replace(/\s+/g, "");
  if (clean.length % 2 !== 0) throw new Error("十六进制长度必须偶数");
  if (!/^[0-9a-fA-F]+$/.test(clean)) throw new Error("非法十六进制字符");
  const bytes = [];
  for (let i = 0; i < clean.length; i += 2) {
    bytes.push(parseInt(clean.substr(i, 2), 16));
  }
  return new TextDecoder("utf-8").decode(new Uint8Array(bytes));
}

// 统一返回JSON
function jsonResponse(obj, status = 200) {
  return new Response(JSON.stringify(obj, null, 2), {
    status,
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
      "Access-Control-Allow-Headers": "*"
    }
  });
}

export default {
  async fetch(request) {
    const url = new URL(request.url);
    const path = url.pathname;

    // 预检OPTIONS跨域
    if (request.method === "OPTIONS") {
      return jsonResponse({ ok: true });
    }

    try {
      // 首页 /
      if (path === "/") {
        return jsonResponse({
          name: "BM UTF8 API",
          auther: AUTHER,
          qq: QQ,
          api: [
            "GET /tout?text=文本 编码",
            "GET /tin?hex=十六进制 解码"
          ]
        });
      }

      // 编码接口 /tout
      if (path === "/tout") {
        const text = url.searchParams.get("text");
        if (!text) return jsonResponse({ code: 400, msg: "缺少text参数", data: null }, 400);
        const data = utf8EncodeRaw(text);
        return jsonResponse({ code: 200, msg: "success", data, auther: AUTHER, qq: QQ });
      }

      // 解码接口 /tin
      if (path === "/tin") {
        const hex = url.searchParams.get("hex");
        if (!hex) return jsonResponse({ code: 400, msg: "缺少hex参数", data: null }, 400);
        const data = utf8DecodeRaw(hex);
        return jsonResponse({ code: 200, msg: "success", data, auther: AUTHER, qq: QQ });
      }

      // 404
      return jsonResponse({ code: 404, msg: "接口不存在", data: null }, 404);
    } catch (err) {
      return jsonResponse({ code: 500, msg: err.message, data: null }, 500);
    }
  }
};