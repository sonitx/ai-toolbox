import React from 'react';
import Dropdown from './components/Dropdown';
import TextInput from './components/TextInput';
import Button from './components/Button';
import LoadingSpinner from './components/LoadingSpinner';
import TextDisplay from './components/TextDisplay';
import ChartDisplay from './components/ChartDisplay';
import { AGENTS } from './constants';
import { Agent } from './types';
import { useChatLogic } from './hooks/useChatLogic';

const App: React.FC = () => {
  const {
    selectedAgentId,
    selectedAgent,
    userPrompt,
    response,
    isLoading,
    error,
    handleAgentChange,
    handlePromptChange,
    handleGenerate,
  } = useChatLogic();

  return (
    <div className="flex flex-col min-h-screen font-sans antialiased text-gray-900 dark:text-gray-100">
      <header className="w-full text-center py-8 bg-gradient-to-r from-blue-600 to-indigo-700 dark:from-gray-900 dark:to-gray-950 text-white shadow-lg">
        <h1 className="text-5xl font-extrabold mb-3 leading-tight tracking-tight">
          Gemini AI Playground
        </h1>
        <p className="text-xl opacity-90 max-w-2xl mx-auto">
          Explore the capabilities of Gemini AI agents for text generation and dynamic data visualization.
        </p>
      </header>

      <main className="flex-grow w-full max-w-4xl mx-auto p-4 sm:p-6 md:p-8 transform -translate-y-8 z-10">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl p-6 sm:p-8 md:p-10 space-y-7 border border-gray-100 dark:border-gray-700">
          <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-5">
            <label htmlFor="agent-select" className="block text-lg font-semibold text-gray-700 dark:text-gray-200 min-w-[120px]">
              Choose Agent:
            </label>
            <Dropdown<Agent>
              label="agent-select"
              options={AGENTS}
              value={selectedAgentId}
              onChange={handleAgentChange}
              getKey={(agent) => agent.id}
              getLabel={(agent) => agent.name}
              className="flex-grow"
              disabled={isLoading}
            />
          </div>

          {selectedAgent && (
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 pl-2 sm:pl-[140px]">
              {selectedAgent.description}
            </p>
          )}

          <TextInput
            label="user-prompt"
            placeholder={`Enter your prompt here. E.g., '${selectedAgent?.isChartAgent ? 'Generate a bar chart of monthly sales for Q1 2023' : 'Tell me a short story about a space cat'}'`}
            value={userPrompt}
            onChange={handlePromptChange}
            minRows={5}
            maxRows={10}
            disabled={isLoading}
          />

          <Button onClick={handleGenerate} loading={isLoading} disabled={isLoading} className="w-full" size="lg">
            Generate Response
          </Button>

          {error && (
            <div
              className="p-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-700 text-red-800 dark:text-red-100 rounded-lg font-medium text-center"
              role="alert"
            >
              <strong>Error:</strong> {error}
            </div>
          )}

          {isLoading && <LoadingSpinner className="mt-8" />}

          {response && response.type === 'text' && (
            <TextDisplay text={response.content} />
          )}

          {response && response.type === 'chart' && (
            <ChartDisplay data={response.content} />
          )}
        </div>
      </main>

      <footer className="mt-auto w-full text-center py-6 text-gray-600 dark:text-gray-400 text-md border-t border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800">
        <p>Powered by Google Gemini API</p>
      </footer>
    </div>
  );
};

export default App;