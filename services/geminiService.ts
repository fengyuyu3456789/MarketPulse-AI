import { GoogleGenAI } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const analyzeStocks = async (stockSymbols: string[]): Promise<AnalysisResult> => {
  if (stockSymbols.length === 0) {
    throw new Error("请选择至少一支股票进行分析");
  }

  const stocksListStr = stockSymbols.join(", ");
  
  // Prompt engineering to force a structured Markdown report based on Search results
  const prompt = `
    作为一位专业的金融分析师，请利用 Google Search 工具查询以下股票在过去 48 小时内的最新动态和新闻: ${stocksListStr}。
    
    请根据搜索结果，撰写一份中文分析简报。请严格按照以下 Markdown 格式输出:

    # 📅 最新资讯时间线
    (在此处列出所有相关新闻，按时间倒序排列。每条新闻必须包含具体时间、股票代码和新闻摘要)
    *   **[时间]** 🏷️ [股票代码] : [新闻标题/核心摘要]

    # 📊 个股动态深度分析
    (针对每一支被查询的股票，进行单独分析)
    
    ## [股票代码/名称]
    *   **核心事件**: (简述发生的关键事件)
    *   **情绪面**: (看多 / 看空 / 中性)
    *   **分析结论**: (基于新闻的短期走势预判和分析)

    # 💡 投资机会与风险提示
    (综合总结)

    注意：如果某支股票没有近期重大新闻，请明确指出。
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash", // Using Flash for speed and search capability
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }], // Enable Google Search Grounding
        // Note: responseMimeType is NOT supported with googleSearch
      },
    });

    const markdownText = response.text || "未能生成分析报告，请稍后再试。";
    
    // Extract grounding chunks to display sources
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

    return {
      markdown: markdownText,
      groundingChunks: groundingChunks
    };

  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("获取分析数据失败，请检查网络或 API Key。");
  }
};
