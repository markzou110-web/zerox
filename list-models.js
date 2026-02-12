// 解决 Node.js v25+ 中 SlowBuffer 缺失导致的兼容性问题
const buffer = require('buffer');
if (typeof buffer.SlowBuffer === 'undefined') {
    buffer.SlowBuffer = buffer.Buffer;
}

require('dotenv').config();
const { GoogleGenAI } = require("@google/genai");

async function listModels() {
    const genAI = new GoogleGenAI(process.env.GEMINI_API_KEY);

    try {
        console.log("正在尝试列出可用的 Gemini 模型...");

        // 使用 node 内置的 fetch
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${process.env.GEMINI_API_KEY}`);
        const data = await response.json();

        if (data.models) {
            console.log("可用模型列表:");
            data.models.forEach(m => {
                console.log(`- ${m.name} (${m.displayName})`);
            });
        } else {
            console.log("未找到模型或发生错误:", data);
        }
    } catch (error) {
        console.error("列出模型时出错:", error);
    }
}

listModels();
