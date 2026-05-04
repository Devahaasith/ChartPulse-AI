import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function analyzeStockChart(
  imageContent?: { data: string; mimeType: string },
  symbolHint?: string
): Promise<AnalysisResult> {
  const prompt = `
    Analyze this stock chart image ${symbolHint ? `(likely ticker: ${symbolHint})` : ''}.
    Act as a professional technical analyst. Identify:
    1. The core trend (Bullish, Bearish, or Neutral).
    2. Expected duration of this trend (e.g., '2-3 weeks', 'next quarter').
    3. Potential reversal indicators to watch for (e.g., 'Break below $150', 'Bearish engulfing candle').
    4. Support and resistance levels.
    5. Key technical indicators visible (RSI, Moving Averages, MACD, etc.).
    6. A prediction for the next short-to-medium term movement (Up/Down/Sideways).
    7. A confidence score between 0 and 100.
    8. Provide a concise summary and a clear recommendation.

    Return the result in JSON format matching this schema:
    {
      "symbol": "Ticker name if identifiable",
      "prediction": "bullish" | "bearish" | "neutral",
      "confidence": number,
      "summary": "High-level takeaway",
      "expectedDuration": "Estimated time for the trend",
      "reversalIndicators": ["Signal 1", "Signal 2"],
      "technicalDetails": {
        "labels": ["Trend", "RSI", "MA 50/200", ...],
        "values": ["Strong Uptrend", "65 (Overbought range)", "Golden Cross forming", ...]
      },
      "recommendation": "Buy / Sell / Hold / Watch",
      "keyLevels": {
        "support": ["$price1", "$price2"],
        "resistance": ["$price1", "$price2"]
      }
    }
  `;

  const contents: any = {
    parts: [
      { text: prompt }
    ]
  };

  if (imageContent) {
    contents.parts.push({
      inlineData: {
        mimeType: imageContent.mimeType,
        data: imageContent.data
      }
    });
  } else if (symbolHint) {
    contents.parts.push({
      text: `No image provided. Please use your internal knowledge and recent search grounding (if available) to analyze the recent historical trends of ${symbolHint} and provide a technical outlook.`
    });
  } else {
    throw new Error("Either a chart image or a stock symbol must be provided.");
  }

  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          symbol: { type: Type.STRING },
          prediction: { type: Type.STRING, enum: ["bullish", "bearish", "neutral"] },
          confidence: { type: Type.NUMBER },
          summary: { type: Type.STRING },
          expectedDuration: { type: Type.STRING },
          reversalIndicators: { type: Type.ARRAY, items: { type: Type.STRING } },
          technicalDetails: {
            type: Type.OBJECT,
            properties: {
              labels: { type: Type.ARRAY, items: { type: Type.STRING } },
              values: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          },
          recommendation: { type: Type.STRING },
          keyLevels: {
            type: Type.OBJECT,
            properties: {
              support: { type: Type.ARRAY, items: { type: Type.STRING } },
              resistance: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        },
        required: ["symbol", "prediction", "confidence", "summary", "technicalDetails", "recommendation", "keyLevels", "expectedDuration", "reversalIndicators"]
      }
    }
  });

  return JSON.parse(response.text || "{}");
}
