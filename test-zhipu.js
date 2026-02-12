// 解决 Node.js v25+ 中 SlowBuffer 缺失导致的兼容性问题
const buffer = require('buffer');
const fs = require('fs');
const path = require('path');
if (typeof buffer.SlowBuffer === 'undefined') {
    buffer.SlowBuffer = buffer.Buffer;
}

require('dotenv').config();

// 引用编译好的 JS 代码
const { zerox } = require("./node-zerox/dist/index");

async function runTest() {
    console.log("正在启动 Zerox OCR 测试 (使用智谱 AI - GLM-4V-Plus)...");

    // 检查 API KEY
    if (!process.env.ZHIPU_API_KEY) {
        console.error("❌ 错误: 未在 .env 中设置 ZHIPU_API_KEY");
        return;
    }

    try {
        const result = await zerox({
            // 👇 在这里更换你想要处理的文件路径 (可以是本地路径或 URL)
            filePath: "/Users/liangzou/Desktop/PDA TR22-2025-Process-Simulation-for-Aseptically-Filled-Products_Extracted.pdf",
            modelProvider: "OPENAI", // 智谱使用 OpenAI 兼容协议
            model: "glm-4v-plus",   // 智谱最新的视觉模型
            credentials: {
                apiKey: process.env.ZHIPU_API_KEY,
            },
            outputDir: "./",           // ✨ 新增：处理结果将自动保存为同名的 .md 文件
            correctOrientation: false, // 关闭方向矫正，避免 Tesseract 网络下载问题
            cleanup: true,             // 测试完成后清理临时文件
            concurrency: 1,            // 并发设为 1 比较稳
            maxRetries: 3,             // ✨ 新增：遇到网络抖动自动重试 3 次
            llmParams: {
                logprobs: false,       // 智谱有些模型不支持 logprobs，强制关闭
                maxTokens: 2000,       // 限制长度比较稳
            }
        });

        console.log("-----------------------------------------");
        console.log("✅ 智谱 AI OCR 处理成功！");
        console.log("任务 ID (原文件名):", result.fileName);
        console.log("总页数:", result.pages.length);

        // --- 自动按原文件重命名 ---
        const inputFilePath = "/Users/liangzou/Desktop/PDA TR22-2025-Process-Simulation-for-Aseptically-Filled-Products_Extracted.pdf";
        const outputDir = "./";
        const originalBaseName = path.basename(inputFilePath, path.extname(inputFilePath));
        const generatedFilePath = path.join(outputDir, `${result.fileName}.md`);
        const finalFilePath = path.join(outputDir, `${originalBaseName}.md`);

        if (fs.existsSync(generatedFilePath)) {
            fs.renameSync(generatedFilePath, finalFilePath);
            console.log(`✨ 结果已保存为: ${finalFilePath}`);
        }
        // -------------------------


        result.pages.forEach((p, i) => {
            console.log(`第 ${i + 1} 页状态: ${p.status}`);
            if (p.status === "ERROR") {
                console.log(`错误信息: ${p.error}`);
                if (p.error && p.error.response && p.error.response.data) {
                    console.log("智谱返回的详细错误:", JSON.stringify(p.error.response.data, null, 2));
                }
            } else {
                console.log(`内容预览 (前 200 字): ${p.content.substring(0, 200)}...`);
            }
        });
        console.log("-----------------------------------------");

    } catch (error) {
        console.error("❌ 智谱 AI OCR 测试出现错误:");
        console.error(error);
    }
}

runTest();
