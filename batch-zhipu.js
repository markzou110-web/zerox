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

/**
 * 批量处理文件夹中的 PDF 文件
 * @param {string} inputDir 输入文件夹路径
 * @param {string} outputDir 输出文件夹路径
 */
async function processBatch(inputDir, outputDir) {
    console.log(`🚀 开始批量处理文件夹: ${inputDir}`);

    // 1. 检查 API KEY
    if (!process.env.ZHIPU_API_KEY) {
        console.error("❌ 错误: 未在 .env 中设置 ZHIPU_API_KEY");
        return;
    }

    // 2. 检查并创建输出目录
    if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
    }

    // 3. 读取所有 PDF 文件
    const files = fs.readdirSync(inputDir).filter(file => file.toLowerCase().endsWith('.pdf'));

    if (files.length === 0) {
        console.log("⚠️ 未在文件夹中找到 PDF 文件。");
        return;
    }

    console.log(`📂 找到 ${files.length} 个 PDF 文件，准备开始处理...`);

    for (const file of files) {
        const filePath = path.join(inputDir, file);
        const originalBaseName = path.basename(file, path.extname(file));
        const finalFilePath = path.join(outputDir, `${originalBaseName}.md`);

        // 检查是否已经生成过结果（跳过已处理的文件，如果不需要可删除此段）
        if (fs.existsSync(finalFilePath)) {
            console.log(`⏩ 跳过已存在的文件: ${originalBaseName}.md`);
            continue;
        }

        console.log(`\n📄 正在处理: ${file}...`);

        try {
            const result = await zerox({
                filePath: filePath,
                modelProvider: "OPENAI",     // 智谱使用 OpenAI 兼容协议
                model: "glm-4v-plus",        // 智谱最新的视觉模型
                credentials: {
                    apiKey: process.env.ZHIPU_API_KEY,
                },
                outputDir: outputDir,
                correctOrientation: false,
                cleanup: true,
                concurrency: 1,              // 批量处理时建议设为 1 或 2，避免触发 API 限制
                maxRetries: 3,
                llmParams: {
                    logprobs: false,
                    maxTokens: 2000,
                }
            });

            // 4. 处理完成后自动重命名
            const generatedFilePath = path.join(outputDir, `${result.fileName}.md`);
            if (fs.existsSync(generatedFilePath)) {
                fs.renameSync(generatedFilePath, finalFilePath);
                console.log(`✅ 处理成功: ${file} -> ${originalBaseName}.md`);
            } else {
                console.warn(`⚠️ 未能找到生成的临时文件: ${result.fileName}.md`);
            }

        } catch (error) {
            console.error(`❌ 处理文件 ${file} 时出错:`);
            console.error(error);
            // 继续处理下一个文件
        }
    }

    console.log("\n✨ 批量处理任务完成！");
}

// --- 配置区域 ---
const INPUT_DIRECTORY = "/Users/liangzou/Jichuan_副本/Jichuan/99_Attachments/Regulations/PDA"; // 👈 修改为你存放 PDF 的文件夹
const OUTPUT_DIRECTORY = "/Users/liangzou/Jichuan_副本/Jichuan/99_Attachments/Regulations/PDA";               // 👈 处理结果存放的文件夹

// 如果文件夹不存在，请手动创建或在此指定
// processBatch(INPUT_DIRECTORY, OUTPUT_DIRECTORY);

// 为了方便你测试，我默认使用你桌面的路径（请根据实际情况修改）
processBatch(INPUT_DIRECTORY, OUTPUT_DIRECTORY);
