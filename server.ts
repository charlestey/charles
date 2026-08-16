import "dotenv/config";
import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";


async function startServer() {
  const app = express();
  const PORT = 3000;

  // Allow larger payload for multiple high-res image uploads
  app.use(express.json({ limit: "50mb" }));

  // Shared Gemini client
  const getAi = (clientApiKey?: string) => {
    const apiKey = clientApiKey?.trim() || process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      throw new Error(
        "GEMINI_API_KEY environment variable is missing. 请在 .env 文件中设置 GEMINI_API_KEY，或在页面【API Key 设置】中输入您的 Google Gemini API 金钥。"
      );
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

  // Parse one or multiple handwritten ledger photos or plain text sales using Gemini
  app.post("/api/parse-ledger", async (req, res) => {
    try {
      const { images, imageBase64, mimeType, textInput, products } = req.body;

      // Normalize images array
      const imageList: { imageBase64: string; mimeType?: string }[] = [];
      if (Array.isArray(images) && images.length > 0) {
        imageList.push(...images);
      } else if (imageBase64) {
        imageList.push({ imageBase64, mimeType });
      }

      if (imageList.length === 0 && !textInput) {
        return res.status(400).json({
          success: false,
          error: "请提供至少一张手写账本图片或输入文字销售数据。",
        });
      }

      const clientApiKey =
        (req.headers["x-gemini-api-key"] as string) || req.body.apiKey;
      const ai = getAi(clientApiKey);

      // Build product matching reference for system instruction
      let productCatalogList = "";
      if (Array.isArray(products) && products.length > 0) {
        productCatalogList = products
          .map(
            (p: any) =>
              `- ID:${p.id} | 编号: [${p.code || `${p.id}号`}] | 名称: [${p.name}]`
          )
          .join("\n");
      } else {
        productCatalogList = `
- ID:1 | 编号: 1号 | 名称: 健康配套
- ID:2 | 编号: 2号 | 名称: 肉干肉丝
- ID:3 | 编号: 3号 | 名称: 肉干肉丝蛋
- ID:4 | 编号: 4号 | 名称: 热狗蛋
- ID:5 | 编号: 5号 | 名称: 火腿蛋
- ID:6 | 编号: 6号 | 名称: 热狗火腿
- ID:7 | 编号: 7号 | 名称: 热狗火腿蛋
- ID:8 | 编号: 8号 | 名称: 至尊
- ID:9 | 编号: 9号 | 名称: 乌达`;
      }

      const systemPrompt = `你是一个档口肉干面包店的智能核账助手。
你的任务是解析一张或多张手写账本照片（例如多页记账本、正反面、早晚市记录，或口述文字速记），精准汇总提取每个单品的售出数量（粒/个）。

当前档口自定义单品目录：
${productCatalogList}

核心识别与汇总规则：
1. 【多图综合累加】：如果用户上传了多张照片，请逐一识别每一张照片中的销售记录，并将同一单品在不同照片或不同区域出现的数量【全部累加汇总】得到最终总销量。
2. 【手写与记号辨识】：仔细识别照片中的手写汉字、缩写、阿拉伯数字与“正”字划线记号（一个“正”字代表5粒，“正正”=10，三划=3，||||=4，圈选数字等）。
3. 【智能单品映射】：根据用户单品目录中的【编号】与【名称】进行匹配归类（例如：“1号”、“健康”、“健康配套”对应 ID:1；“3号”、“肉干蛋”、“肉干肉丝蛋”对应 ID:3；“otak”、“乌达”对应 乌达单品等）。
4. 【精准数量返回】：只返回识别出的有效 productId 及其累加总数量 quantity。如果某单品未出现则返回0或不包含在列表。`;

      const contents: any[] = [];

      // Add all images to the request
      if (imageList.length > 0) {
        for (let i = 0; i < imageList.length; i++) {
          const img = imageList[i];
          const cleanBase64 = img.imageBase64.replace(
            /^data:image\/\w+;base64,/,
            ""
          );
          contents.push({
            inlineData: {
              mimeType: img.mimeType || "image/jpeg",
              data: cleanBase64,
            },
          });
        }

        const promptText =
          imageList.length > 1
            ? `请综合分析以上共 ${imageList.length} 张手写账本图片，识别每一张图片中的销售项目，并【将所有图片中的相同单品数量合并累加】，输出最终的各单品总销售量。${
                textInput ? `\n用户补充说明：${textInput}` : ""
              }`
            : `请识别手写账本照片中的销售项目及各自卖出的数量。${
                textInput ? `\n用户补充说明：${textInput}` : ""
              }`;

        contents.push({ text: promptText });
      } else {
        contents.push({
          text: `请解析以下档口销售文本记录并提取各单品数量：\n\n"${textInput}"`,
        });
      }

      // 1. 动态获取当前 API Key 支持的活跃 Gemini 模型列表
      let candidateModels: string[] = [];
      try {
        const list = await ai.models.list();
        for await (const m of list) {
          const name = m.name?.replace(/^models\//, "") || "";
          if (
            name.includes("gemini") &&
            !name.includes("embedding") &&
            !name.includes("aqa") &&
            !name.includes("imagen") &&
            !name.includes("veo") &&
            !name.includes("tts")
          ) {
            candidateModels.push(name);
          }
        }
        // 优先尝试 flash 模型以获得更快速度与高可用性
        candidateModels.sort((a, b) => {
          const aFlash = a.includes("flash") ? 1 : 0;
          const bFlash = b.includes("flash") ? 1 : 0;
          return bFlash - aFlash;
        });
        console.log("[Gemini AI] 动态获取可用模型列表:", candidateModels);
      } catch (err) {
        console.warn("[Gemini AI] 动态查询模型列表失败，使用预设模型候选:", err);
      }

      if (candidateModels.length === 0) {
        candidateModels = [
          "gemini-3.7-flash",
          "gemini-3.7-flash-preview",
          "gemini-3-flash",
          "gemini-2.5-flash",
          "gemini-2.0-flash",
          "gemini-2.5-pro",
        ];
      }

      const preferredModel = req.body.model || process.env.GEMINI_MODEL;
      const modelsToTry = preferredModel
        ? [preferredModel, ...candidateModels.filter((m) => m !== preferredModel)]
        : candidateModels;

      let response: any = null;
      let usedModel = "";
      let lastError: any = null;

      // 2. 依次遍历可用模型，并针对 503/429 尖峰进行指數退避重試
      for (const model of modelsToTry) {
        let isModelUnsupported = false;
        for (let attempt = 1; attempt <= 3; attempt++) {
          try {
            console.log(
              `[Gemini AI] 正在呼叫模型 ${model} (第 ${attempt}/3 次嘗試)...`
            );
            response = await ai.models.generateContent({
              model,
              contents,
              config: {
                systemInstruction: systemPrompt,
                responseMimeType: "application/json",
                responseSchema: {
                  type: Type.OBJECT,
                  properties: {
                    items: {
                      type: Type.ARRAY,
                      description: "识别并汇总出的单品及其最终售出总数量列表",
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          productId: {
                            type: Type.INTEGER,
                            description: "单品对应ID (匹配单品目录)",
                          },
                          quantity: {
                            type: Type.INTEGER,
                            description: "售出总数量（粒）",
                          },
                        },
                        required: ["productId", "quantity"],
                      },
                    },
                    explanation: {
                      type: Type.STRING,
                      description: "简短说明识别到的多页照片内容、总页数及合并计算详情",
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

            usedModel = model;
            console.log(
              `[Gemini AI] 成功透過模型 ${model} 完成識別 (第 ${attempt} 次嘗試)`
            );
            break;
          } catch (err: any) {
            lastError = err;
            const status = err?.status || err?.code;
            const message = String(err?.message || "");
            console.warn(
              `[Gemini AI] 模型 ${model} 第 ${attempt} 次呼叫失敗 (狀態碼 ${status}): ${message.slice(
                0,
                120
              )}`
            );

            const is404 =
              status === 404 ||
              message.includes("404") ||
              message.includes("not found") ||
              message.includes("no longer available");

            if (is404) {
              isModelUnsupported = true;
              break;
            }

            const is503 =
              status === 503 ||
              message.includes("503") ||
              message.includes("high demand") ||
              message.includes("UNAVAILABLE");

            const is429 =
              status === 429 ||
              message.includes("429") ||
              message.includes("Resource has been exhausted");

            if (is503 || is429) {
              if (attempt < 3) {
                const backoffMs = attempt * 1200;
                console.log(
                  `[Gemini AI] 檢測到伺服器負載尖峰，等待 ${backoffMs}ms 後重試模型 ${model}...`
                );
                await new Promise((r) => setTimeout(r, backoffMs));
                continue;
              }
              // 該模型 3 次重試皆超載，切換至下一個候選模型
              break;
            }

            // 其他非重試錯誤（如認證失敗 400/401/403）直接拋出
            throw err;
          }
        }

        if (response) {
          break;
        }

        if (isModelUnsupported) {
          continue;
        }
      }

      if (!response) {
        throw (
          lastError ||
          new Error("Google Gemini AI 目前處於高負載狀態，請稍候重試。")
        );
      }

      const jsonStr = response.text?.trim() || "{}";
      const parsedData = JSON.parse(jsonStr);

      // Convert items array to productId -> quantity mapping
      const itemCounts: Record<number, number> = {};
      if (Array.isArray(parsedData.items)) {
        for (const item of parsedData.items) {
          if (item && typeof item.productId === "number") {
            itemCounts[item.productId] =
              (itemCounts[item.productId] || 0) +
              Math.max(0, Math.round(item.quantity || 0));
          }
        }
      }

      return res.json({
        success: true,
        itemCounts,
        explanation: `${parsedData.explanation || "已成功识别并汇总所有账本记录"}${
          usedModel ? ` (由 ${usedModel} 智能解析)` : ""
        }`,
        rawTextFound: parsedData.rawTextFound || "",
        modelUsed: usedModel,
      });
    } catch (err: any) {
      console.error("Gemini parse-ledger error:", err);
      return res.status(500).json({
        success: false,
        error: err.message || "识别解析失败，请检查网络或重试。",
      });
    }
  });

  // Vite middleware for development vs Static serving in production
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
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
