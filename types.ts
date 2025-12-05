
import { Type } from "@google/genai";

export interface Agent {
  id: string;
  name: string;
  model: string;
  description: string;
  isChartAgent: boolean; // Indicates if this agent is designed to return chart data
}

export type ChartType = 'bar' | 'line' | 'pie' | 'table';
export type ResponseType = 'text' | 'chart'; // New type for user-selected response format

export interface ChartDataset {
  label: string;
  data: number[];
  backgroundColor?: string | string[];
  borderColor?: string | string[];
  borderWidth?: number;
}

export interface ChartData {
  type: Exclude<ChartType, 'table'>;
  title: string;
  labels: string[];
  datasets: ChartDataset[];
}

export interface TableData {
  type: 'table';
  title: string;
  headers: string[];
  rows: string[][];
}

export type GeminiResponseData = {
  type: 'text';
  content: string;
} | {
  type: 'chart';
  content: ChartData | TableData;
};

// Response schema for structured chart data from Gemini
export const CHART_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    type: {
      type: Type.STRING,
      enum: ['bar', 'line', 'pie', 'table'],
      description: 'The type of chart or data structure to generate (bar, line, pie, or table).',
    },
    title: {
      type: Type.STRING,
      description: 'The title of the chart or table.',
    },
    labels: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Labels for the x-axis or categories for the chart. Required for charts.',
    },
    headers: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Headers for the table columns. Required for table type.',
    },
    datasets: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          label: {
            type: Type.STRING,
            description: 'Label for the dataset.',
          },
          data: {
            type: Type.ARRAY,
            items: { type: Type.NUMBER },
            description: 'Numeric data for the dataset.',
          },
          backgroundColor: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Background colors for the chart elements.',
          },
          borderColor: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Border colors for the chart elements.',
          },
          borderWidth: {
            type: Type.NUMBER,
            description: 'Border width for chart elements.',
          },
        },
        required: ['label', 'data'],
      },
      description: 'Data series for the chart. Required for charts.',
    },
    rows: {
      type: Type.ARRAY,
      items: {
        type: Type.ARRAY,
        items: { type: Type.STRING },
      },
      description: 'Rows of data for the table. Required for table type.',
    },
  },
  required: ['type', 'title'],
  propertyOrdering: ['type', 'title', 'labels', 'headers', 'datasets', 'rows'],
};