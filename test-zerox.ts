import * as dotenv from "dotenv";
dotenv.config();

// 我们直接引用编译好的代码
import { zerox } from "./node-zerox/dist/index";
import { ModelOptions, ModelProvider } from "./node-zerox/dist/types";

async function runTest() {
  console.log("正在启动 Zerox OCR 测试 (使用 Gemini)...");
  
  try {
    const result = await zerox({
      // 示例 PDF 链接
      filePath: "https://omni-demo-data.s3.amazonaws.com/test/cs101.pdf",
      modelProvider: ModelProvider.GOOGLE,
      model: ModelOptions.GOOGLE_GEMINI_1_5_FLASH, // 使用 Flash 模型，速度快且免费额度友好
      credentials: {
        apiKey: process.env.GEMINI_API_KEY || "",
      },
      // 这里的 gs 路径我们需要手动指定，防止和你电脑里的 git status (gs) 冲突
      llmParams: {
        // 如果内部需要调用 gs，我们确保它能找到正确的路径
        // 注意：zerox 内部目前不直接允许通过参数传 gs 路径，但我们可以通过环境变量来影响某些底层工具
      }
    });

    console.log("OCR 处理成功！");
    console.log("文件名:", result.fileName);
    console.log("总页数:", result.pages.length);
    console.log("第一页内容预览:");
    console.log(result.pages[0].content.substring(0, 500) + "...");
    
  } catch (error) {
    console.error("OCR 测试失败:", error);
  }
}

runTest();
