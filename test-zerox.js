// 解决 Node.js v25+ 中 SlowBuffer 缺失导致的兼容性问题
const buffer = require('buffer');
if (typeof buffer.SlowBuffer === 'undefined') {
    buffer.SlowBuffer = buffer.Buffer;
}

require('dotenv').config();

// 引用编译好的 JS 代码
const { zerox } = require("./node-zerox/dist/index");

async function runTest() {
    console.log("正在启动 Zerox OCR 测试 (使用 Gemini)...");

    try {
        const result = await zerox({
            // 示例 PDF 链接
            filePath: "https://omni-demo-data.s3.amazonaws.com/test/cs101.pdf",
            modelProvider: "GOOGLE",
            model: "gemini-2.0-flash", // 使用更通用的 Gemini 2.0 模型
            credentials: {
                apiKey: process.env.GEMINI_API_KEY || "",
            },
            correctOrientation: false, // 关闭方向矫正，避免因网络问题下载 Tesseract 语言包失败
            cleanup: true, // 测试完成后清理临时文件
            concurrency: 1 // 将并发降至 1，以防触发免费额度的频率限制 (Rate Limit)
        });

        console.log("-----------------------------------------");
        console.log("✅ 脚本运行结束");
        console.log("文件名:", result.fileName);
        console.log("总页数:", result.pages.length);

        result.pages.forEach((p, i) => {
            console.log(`第 ${i + 1} 页状态: ${p.status}`);
            if (p.status === "ERROR") {
                console.log(`错误信息: ${p.error}`);
            } else {
                console.log(`内容预览 (前 100 字): ${p.content.substring(0, 100)}...`);
            }
        });
        console.log("-----------------------------------------");

    } catch (error) {
        console.error("❌ OCR 测试出现错误:");
        console.error(error);
    }
}

runTest();
