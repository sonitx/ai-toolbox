
import { Agent } from './types';

export const AGENTS: Agent[] = [
  {
    id: 'text-agent-flash',
    name: 'Text Agent (Flash)',
    model: 'gemini-2.5-flash',
    description: 'A fast agent optimized for general text-based conversations.',
    isChartAgent: false,
  },
  {
    id: 'text-agent-pro',
    name: 'Text Agent (Pro)',
    model: 'gemini-3-pro-preview',
    description: 'A powerful agent for complex text tasks, reasoning, and coding.',
    isChartAgent: false,
  },
  {
    id: 'chart-agent-flash',
    name: 'Chart Agent (Flash)',
    model: 'gemini-2.5-flash',
    description: 'Generates structured data for charts (bar, line, pie, table).',
    isChartAgent: true,
  },
  {
    id: 'chart-agent-pro',
    name: 'Chart Agent (Pro)',
    model: 'gemini-3-pro-preview',
    description: 'Generates advanced structured data for charts, suitable for complex visualizations.',
    isChartAgent: true,
  },
];

export const DEFAULT_AGENT_ID = 'text-agent-flash';

// Chart.js default colors for consistency
export const CHART_COLORS = [
  '#ef4444', // red-500
  '#3b82f6', // blue-500
  '#22c55e', // green-500
  '#f59e0b', // amber-500
  '#8b5cf6', // violet-500
  '#ec4899', // pink-500
  '#14b8a6', // teal-500
  '#a855f7', // purple-500
  '#f97316', // orange-500
  '#6b7280', // gray-500
];
