import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Allow larger payload for image uploads
  app.use(express.json({ limit: "25mb" }));

  // Shared Gemini client
  const getAi = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is missing.");
    }
    return new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  };

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
  });

  // Parse handwritten ledger photo or plain text sales using Gemini
  app.post("/api/parse-ledger", async (req, res) => {
    try {
      const { imageBase64, mimeType, textInput } = req.body;

      if (!imageBase64 && !textInput) {
        return res.status(400).json({
          success: false,
          error: "请提供手写账本图片或文本输入数据。",
        });
      }

      const ai = getAi();

      const systemPrompt = `你是一个档口肉干面包店的智能核账助手。
你的任务是解析妈妈手写账本照片（或文字记录/正字计数），提取每个单品的售出数量（粒/个）。

本档口单品对照表：
- 1号 健康配套
- 2号 肉干肉丝
- 3号 肉干肉丝蛋
- 4号 热狗蛋
- 5号 火腿蛋
- 6号 热狗火腿
- 7号 热狗火腿蛋
- 8号 至尊
- 9号 乌达

识别规则：
1. 仔细识别照片中的手写文字、阿拉伯数字、汉字或正字划线记号（一个“正”字代表5粒，“正正”=10，三划=3，||||=4等）。
2. 如果文本中出现“1号”、“健康”、“1号健康配套”等，归类为 productId: 1。
3. 如果出现“2号”、“肉干肉丝”等，归类为 productId: 2。
4. 如果出现“3号”、“肉干肉丝蛋”、“肉干蛋”等，归类为 productId: 3。
5. 如果出现“4号”、“热狗蛋”等，归类为 productId: 4。
6. 如果出现“5号”、“火腿蛋”等，归类为 productId: 5。
7. 如果出现“6号”、“热狗火腿”等，归类为 productId: 6。
8. 如果出现“7号”、“热狗火腿蛋”、“狗腿蛋”等，归类为 productId: 7。
9. 如果出现“8号”、“至尊”等，归类为 productId: 8。
10. 如果出现“9号”、“乌达”、“otak”等，归类为 productId: 9。
11. 即使某个单品数量为0，也不必返回或返回0。请准确汇总所有被提及的单品数量。`;

      const contents: any[] = [];

      if (imageBase64) {
        const cleanBase64 = imageBase64.replace(/^data:image\/\w+;base64,/, "");
        contents.push({
          inlineData: {
            mimeType: mimeType || "image/jpeg",
            data: cleanBase64,
          },
        });
        contents.push({
          text: textInput
            ? `请根据附带的手写账本图片和文字补充记录分析销售数据。附加说明：${textInput}`
            : "请识别这张手写账本照片中的销售项目及各自卖出的数量。",
        });
      } else {
        contents.push({
          text: `请解析以下档口销售文本记录并提取各单品数量：\n\n"${textInput}"`,
        });
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              items: {
                type: Type.ARRAY,
                description: "识别出的单品及其售出数量列表",
                items: {
                  type: Type.OBJECT,
                  properties: {
                    productId: {
                      type: Type.INTEGER,
                      description: "单品编号 (1 到 9)",
                    },
                    quantity: {
                      type: Type.INTEGER,
                      description: "售出数量（粒）",
                    },
                  },
                  required: ["productId", "quantity"],
                },
              },
              explanation: {
                type: Type.STRING,
                description: "简短说明识别到的文字内容或特殊划线记录",
              },
              rawTextFound: {
                type: Type.STRING,
                description: "手写账本照片或文本中读到的原文摘要",
              },
            },
            required: ["items", "explanation"],
          },
        },
      });

      const jsonStr = response.text?.trim() || "{}";
      const parsedData = JSON.parse(jsonStr);

      // Convert items array to productId -> quantity mapping
      const itemCounts: Record<number, number> = {};
      if (Array.isArray(parsedData.items)) {
        for (const item of parsedData.items) {
          if (item.productId >= 1 && item.productId <= 9) {
            itemCounts[item.productId] = (itemCounts[item.productId] || 0) + Math.max(0, Math.round(item.quantity || 0));
          }
        }
      }

      return res.json({
        success: true,
        itemCounts,
        explanation: parsedData.explanation || "已成功识别销售记录",
        rawTextFound: parsedData.rawTextFound || "",
      });
    } catch (err: any) {
      console.error("Gemini parse-ledger error:", err);
      return res.status(500).json({
        success: false,
        error: err.message || "识别解析失败，请重试或改用手动选择。",
      });
    }
  });

  // Vite middleware for development vs Static serving in production
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
