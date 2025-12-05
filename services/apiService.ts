
import { Agent, GeminiResponseData, ResponseType } from '../types';

const API_BASE_URL = 'https://c36d0ddb1a11.ngrok-free.app';

/**
 * Fetches the list of available AI agents from the backend.
 * @returns A promise that resolves to an array of Agent objects.
 */
export const fetchAgents = async (): Promise<Agent[]> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/agents`);
    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Unknown API error' }));
      throw new Error(`Server responded with an error: ${errorData.message || response.statusText}`);
    }
    const agents: Agent[] = await response.json();
    return agents;
  } catch (error: unknown) {
    console.error('API Error (fetchAgents):', error);
    if (error instanceof TypeError && (error.message === 'Failed to fetch' || error.message.includes('NetworkError'))) {
      throw new Error('Could not connect to the API server. Please check your internet connection or console for CORS issues.');
    } else if (error instanceof Error) {
      throw new Error(`Failed to retrieve agents: ${error.message}`);
    }
    throw new Error('An unexpected error occurred while fetching agents.');
  }
};

/**
 * Generates content using a specified AI agent via the backend API.
 * @param agentId The ID of the agent to use for generation.
 * @param question The user's prompt or question.
 * @param responseType The desired format of the response ('text' or 'chart').
 * @returns A promise that resolves to GeminiResponseData (text or chart).
 */
export const generateContent = async (
  agentId: string,
  question: string,
  responseType: ResponseType,
): Promise<GeminiResponseData> => {
  try {
    // The endpoint is expected to be /api/{agent_id}/generate, where {agent_id} is dynamically replaced.
    // The current template literal `${agentId}` correctly places the agent's ID into the URL path.
    const response = await fetch(`${API_BASE_URL}/api/${agentId}/generate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ question, response_type: responseType }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Unknown API error' }));
      throw new Error(`Server responded with an error: ${errorData.message || response.statusText}`);
    }

    const data: GeminiResponseData = await response.json();
    return data;

  } catch (error: unknown) {
    console.error('API Error (generateContent):', error);
    if (error instanceof TypeError && (error.message === 'Failed to fetch' || error.message.includes('NetworkError'))) {
      throw new Error('Could not connect to the API server. Please check your internet connection or console for CORS issues.');
    } else if (error instanceof Error) {
      throw new Error(`Failed to generate content: ${error.message}`);
    }
    throw new Error('An unexpected error occurred during content generation.');
  }
};