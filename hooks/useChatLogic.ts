import { useState, useEffect, useCallback } from 'react';
import { DEFAULT_AGENT_ID } from '../constants';
import { Agent, GeminiResponseData, ResponseType } from '../types';
import { fetchAgents, generateContent } from '../services/apiService'; // Updated import

interface ChatLogic {
  availableAgents: Agent[];
  selectedAgentId: string;
  selectedAgent: Agent | undefined;
  userPrompt: string;
  responseType: ResponseType;
  response: GeminiResponseData | null;
  isLoading: boolean;
  isAgentsLoading: boolean;
  error: string | null;
  agentsError: string | null;
  handleAgentChange: (value: string) => void;
  handleResponseTypeChange: (value: ResponseType) => void;
  handlePromptChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  handleGenerate: () => Promise<void>;
}

export const useChatLogic = (): ChatLogic => {
  const [availableAgents, setAvailableAgents] = useState<Agent[]>([]);
  const [selectedAgentId, setSelectedAgentId] = useState<string>('');
  const [userPrompt, setUserPrompt] = useState<string>('');
  const [responseType, setResponseType] = useState<ResponseType>('text');
  const [response, setResponse] = useState<GeminiResponseData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false); // For content generation
  const [isAgentsLoading, setIsAgentsLoading] = useState<boolean>(true); // For fetching agents
  const [error, setError] = useState<string | null>(null); // For content generation error
  const [agentsError, setAgentsError] = useState<string | null>(null); // For agent fetching error

  const selectedAgent = availableAgents.find((agent) => agent.id === selectedAgentId);

  // Fetch agents on component mount
  useEffect(() => {
    const getAgents = async () => {
      setIsAgentsLoading(true);
      setAgentsError(null);
      try {
        const agents = await fetchAgents();
        setAvailableAgents(agents);
        if (agents.length > 0) {
          // Try to set default agent or fall back to the first one
          const defaultAgentExists = agents.some(agent => agent.id === DEFAULT_AGENT_ID);
          setSelectedAgentId(defaultAgentExists ? DEFAULT_AGENT_ID : agents[0].id);
        } else {
          setAgentsError('No agents available from API.');
        }
      } catch (err: unknown) {
        console.error('Failed to fetch agents:', err);
        if (err instanceof Error) {
          setAgentsError(err.message);
        } else {
          setAgentsError('An unexpected error occurred while loading agents.');
        }
      } finally {
        setIsAgentsLoading(false);
      }
    };
    getAgents();
  }, []);

  // Effect to handle responseType change when selected agent changes
  useEffect(() => {
    if (selectedAgent && !selectedAgent.isChartAgent && responseType === 'chart') {
      // If the selected agent cannot produce charts, force responseType to 'text'
      setResponseType('text');
    }
    // Clear response and error whenever agent or response type changes
    setResponse(null);
    setError(null);
  }, [selectedAgent, responseType]);


  const handleGenerate = useCallback(async () => {
    if (!selectedAgent) {
      setError('Please select an agent.');
      return;
    }
    if (!userPrompt.trim()) {
      setError('Please enter a prompt.');
      return;
    }

    setIsLoading(true);
    setError(null);
    setResponse(null);

    try {
      const apiResponse = await generateContent(selectedAgent.id, userPrompt, responseType);
      setResponse(apiResponse);
    } catch (err: unknown) {
      console.error('Generation error:', err);
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unexpected error occurred during content generation.');
      }
    } finally {
      setIsLoading(false);
    }
  }, [selectedAgent, userPrompt, responseType]);

  const handleAgentChange = useCallback((value: string) => {
    setSelectedAgentId(value);
  }, []);

  const handleResponseTypeChange = useCallback((value: string) => {
    setResponseType(value as ResponseType);
  }, []);

  const handlePromptChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setUserPrompt(e.target.value);
  }, []);

  return {
    availableAgents,
    selectedAgentId,
    selectedAgent,
    userPrompt,
    responseType,
    response,
    isLoading,
    isAgentsLoading,
    error,
    agentsError,
    handleAgentChange,
    handleResponseTypeChange,
    handlePromptChange,
    handleGenerate,
  };
};