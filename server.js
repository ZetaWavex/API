// API域名
const API_BASE = "https://bm-api.zztxer.dpdns.org";

/**
 * UTF8编码 --tout
 * @param {string} text 原始文字
 * @returns {Promise<string>} 空格分隔大写十六进制
 */
async function bmEncode(text) {
    const res = await fetch(`${API_BASE}/tout?text=${encodeURIComponent(text)}`);
    const json = await res.json();
    if (json.code !== 200) throw new Error(json.msg);
    return json.data;
}

/**
 * UTF8解码 --tin
 * @param {string} hex 十六进制字符串（支持带空格）
 * @returns {Promise<string>} 还原文字
 */
async function bmDecode(hex) {
    const res = await fetch(`${API_BASE}/tin?hex=${encodeURIComponent(hex)}`);
    const json = await res.json();
    if (json.code !== 200) throw new Error(json.msg);
    return json.data;
}

// 测试示例
bmEncode("嘻嘻嘻嘻").then(hex => {
    console.log("编码结果：", hex);
    // 再解码还原
    bmDecode(hex).then(txt => console.log("解码还原：", txt));
});