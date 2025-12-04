import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Agent, GeminiResponseData, CHART_RESPONSE_SCHEMA, ChartData, TableData, ChartType } from '../types';

interface ChartResponseRaw {
  type: ChartType;
  title: string;
  labels?: string[];
  headers?: string[];
  datasets?: Array<{
    label: string;
    data: number[];
    backgroundColor?: string | string[];
    borderColor?: string | string[];
    borderWidth?: number;
  }>;
  rows?: string[][];
}

export const generateGeminiContent = async (
  agent: Agent,
  prompt: string,
): Promise<GeminiResponseData> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  let response: GenerateContentResponse;

  const systemInstruction = agent.isChartAgent
    ? `You are a data visualization assistant. Based on the user's prompt, generate structured JSON data for a chart or table.
       If the request explicitly asks for a 'table', provide data for a table. Otherwise, provide data for a chart (bar, line, or pie).
       Ensure all required fields for the chosen type are present in the JSON.
       For charts, always include 'labels' and 'datasets'. For tables, always include 'headers' and 'rows'.
       Provide meaningful labels, titles, and data. Always choose an appropriate chart type for the data.
       DO NOT include any conversational text or markdown outside the JSON block.
      `
    : `You are a helpful AI assistant. Respond to the user's prompt in plain text or markdown.`;

  try {
    if (agent.isChartAgent) {
      response = await ai.models.generateContent({
        model: agent.model,
        contents: { parts: [{ text: prompt }] },
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: CHART_RESPONSE_SCHEMA,
          // Set a reasonable maxOutputTokens and thinkingBudget for structured data
          maxOutputTokens: 1024,
          thinkingConfig: { thinkingBudget: 512 },
        },
      });

      const rawJson = response.text.trim();
      // Sometimes the model wraps JSON in markdown, try to parse robustly
      const jsonString = rawJson.startsWith('```json') && rawJson.endsWith('```')
        ? rawJson.substring(7, rawJson.length - 3).trim()
        : rawJson;

      const chartResponse: ChartResponseRaw = JSON.parse(jsonString);

      if (chartResponse.type === 'table') {
        const tableData: TableData = {
          type: 'table',
          title: chartResponse.title,
          headers: chartResponse.headers || [],
          rows: chartResponse.rows || [],
        };
        return { type: 'chart', content: tableData };
      } else {
        const chartData: ChartData = {
          type: chartResponse.type,
          title: chartResponse.title,
          labels: chartResponse.labels || [],
          datasets: chartResponse.datasets || [],
        };
        return { type: 'chart', content: chartData };
      }
    } else {
      response = await ai.models.generateContent({
        model: agent.model,
        contents: { parts: [{ text: prompt }] },
        config: {
          systemInstruction: systemInstruction,
        },
      });
      return { type: 'text', content: response.text };
    }
  } catch (error: unknown) {
    console.error('Gemini API Error:', error);
    let errorMessage = 'An unexpected error occurred. Please try again.';
    if (error instanceof Error) {
      if (error.message.includes('API key not valid')) {
        errorMessage = 'Invalid API key. Please check your environment variables.';
      } else if (error.message.includes('Quota exceeded')) {
        errorMessage = 'API quota exceeded. Please check your billing or usage limits.';
      } else if (error.message.includes('Content blocked')) {
        errorMessage = 'The content generated was blocked due to safety concerns. Please try a different prompt.';
      } else if (error.message.includes('Requested entity was not found')) {
        errorMessage = 'Model or resource not found. Ensure the correct model is selected and available.';
      } else {
        errorMessage = error.message;
      }
    }
    throw new Error(`Failed to generate content: ${errorMessage}`);
  }
};