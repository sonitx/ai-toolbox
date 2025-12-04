import { useState, useEffect, useCallback } from 'react';
import { AGENTS, DEFAULT_AGENT_ID } from '../constants';
import { Agent, GeminiResponseData } from '../types';
import { generateGeminiContent } from '../services/geminiService';

interface ChatLogic {
  selectedAgentId: string;
  selectedAgent: Agent | undefined;
  userPrompt: string;
  response: GeminiResponseData | null;
  isLoading: boolean;
  error: string | null;
  handleAgentChange: (value: string) => void;
  handlePromptChange: (event: React.ChangeEvent<HTMLTextAreaElement>) => void;
  handleGenerate: () => Promise<void>;
}

export const useChatLogic = (): ChatLogic => {
  const [selectedAgentId, setSelectedAgentId] = useState<string>(DEFAULT_AGENT_ID);
  const [userPrompt, setUserPrompt] = useState<string>('');
  const [response, setResponse] = useState<GeminiResponseData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const selectedAgent = AGENTS.find((agent) => agent.id === selectedAgentId);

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
      const geminiResponse = await generateGeminiContent(selectedAgent, userPrompt);
      setResponse(geminiResponse);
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
  }, [selectedAgent, userPrompt]);

  const handleAgentChange = useCallback((value: string) => {
    setSelectedAgentId(value);
    setResponse(null); // Clear response when agent changes
    setError(null);    // Clear error when agent changes
  }, []);

  const handlePromptChange = useCallback((e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setUserPrompt(e.target.value);
  }, []);

  return {
    selectedAgentId,
    selectedAgent,
    userPrompt,
    response,
    isLoading,
    error,
    handleAgentChange,
    handlePromptChange,
    handleGenerate,
  };
};