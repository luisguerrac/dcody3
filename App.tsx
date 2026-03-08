import React, { useState, useCallback } from "react";
import { generateSimulation, refineSimulation } from "./services/geminiService";
import SimulationFrame from "./components/SimulationFrame";
import ChatPanel from "./components/ChatPanel";
import ShareModal from "./components/ShareModal";
import {
  Wand2,
  Lightbulb,
  Sparkles,
  Maximize,
  Minimize,
  Download,
  Plus,
} from "lucide-react";

const exampleTopics = [
  "Sistema Solar en órbita",
  "El ciclo del agua",
  "Convección en un líquido",
  "Algoritmo de pathfinding A*",
  "Efecto Doppler del sonido",
];

interface ChatMessage {
  role: "user" | "model";
  text: string;
}

const App: React.FC = () => {
  const [topic, setTopic] = useState<string>("");
  const [currentSimulationTopic, setCurrentSimulationTopic] =
    useState<string>("");
  const [simulationCode, setSimulationCode] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [isRefining, setIsRefining] = useState<boolean>(false);
  const [isMaximized, setIsMaximized] = useState<boolean>(false);
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);

  const handleNewProject = () => {
    setTopic("");
    setCurrentSimulationTopic("");
    setSimulationCode(null);
    setError(null);
    setChatHistory([]);
    setIsMaximized(false);
    setIsShareModalOpen(false);
  };

  const handleGenerate = useCallback(async (prompt: string) => {
    if (!prompt.trim()) {
      setError("Por favor, introduce un tema para la simulación.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setSimulationCode(null);
    setCurrentSimulationTopic(prompt);
    setChatHistory([]);

    try {
      const code = await generateSimulation(prompt);
      setSimulationCode(code);
      setChatHistory([
        {
          role: "model",
          text: `¡He generado una simulación sobre "${prompt}"! ¿Qué te gustaría ajustar o mejorar?`,
        },
      ]);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Hubo un error al generar la simulación. Por favor, inténtalo de nuevo.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleTopicChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setTopic(e.target.value);
    if (error) {
      setError(null);
    }
  };

  const handleTopicButtonClick = (selectedTopic: string) => {
    setTopic(selectedTopic);
    handleGenerate(selectedTopic);
  };

  const handleChatSubmit = async (message: string) => {
    if (!message.trim() || !simulationCode) return;

    const newUserMessage: ChatMessage = { role: "user", text: message };
    setChatHistory((prev) => [...prev, newUserMessage]);
    setIsRefining(true);
    setError(null);

    try {
      const refinedCode = await refineSimulation(simulationCode, message);
      setSimulationCode(refinedCode);
      setTimeout(() => {
        const modelConfirmation: ChatMessage = {
          role: "model",
          text: "¡Listo! He aplicado los cambios que pediste. ¿Necesitas algo más?",
        };
        setChatHistory((prev) => [...prev, modelConfirmation]);
      }, 500);
    } catch (err) {
      console.error(err);
      const errorMessage =
        err instanceof Error
          ? err.message
          : "No pude aplicar los cambios. Por favor, intenta reformular tu petición.";
      setError(errorMessage);
      const modelError: ChatMessage = { role: "model", text: errorMessage };
      setChatHistory((prev) => [...prev, modelError]);
    } finally {
      setIsRefining(false);
    }
  };

  const handleDownload = useCallback(() => {
    if (!simulationCode || !currentSimulationTopic) return;

    const blob = new Blob([simulationCode], { type: "text/html" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    const fileName = `simulacion-${currentSimulationTopic
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")}.html`;

    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setIsShareModalOpen(false);
  }, [simulationCode, currentSimulationTopic]);

  const WelcomeScreen: React.FC = () => (
    <div className="text-center p-8 animate-fade-in max-w-4xl mx-auto">
      <h2 className="text-3xl font-bold text-slate-800 mb-2">
        Bienvenido a DIDACTILY cody
      </h2>
      <p className="text-slate-600 max-w-2xl mx-auto mb-8">
        Introduce cualquier tema educativo y generaré una simulación
        interactiva. Luego, afínala y mejórala usando el chat en tiempo real.
      </p>

      <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-4 text-left mb-10">
        <div className="bg-white p-4 rounded-lg border border-slate-200 flex items-start space-x-3">
          <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center bg-sky-100 text-sky-600 rounded-full">
            <Lightbulb className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-700">
              Educación Interactiva
            </h3>
            <p className="text-sm text-slate-500">
              Genera simulaciones con sliders, botones y física para un
              aprendizaje profundo.
            </p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-lg border border-slate-200 flex items-start space-x-3">
          <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center bg-amber-100 text-amber-600 rounded-full">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-700">
              Refinamiento por Chat
            </h3>
            <p className="text-sm text-slate-500">
              Pide cambios en lenguaje natural y observa cómo tu simulación
              evoluciona al instante.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8">
        <h3 className="text-slate-600 font-semibold mb-4">
          O prueba uno de estos ejemplos:
        </h3>
        <div className="flex flex-wrap justify-center gap-3">
          {exampleTopics.map((ex) => (
            <button
              key={ex}
              onClick={() => handleTopicButtonClick(ex)}
              className="px-4 py-2 bg-slate-200 text-slate-700 font-medium rounded-full hover:bg-indigo-100 hover:text-indigo-600 transition-colors duration-200 text-sm transform hover:scale-105"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  const LoadingScreen: React.FC<{ topic: string }> = ({ topic }) => (
    <div className="text-center text-slate-500 p-8 flex flex-col items-center justify-center min-h-[500px]">
      <svg
        className="animate-spin h-10 w-10 text-indigo-500 mb-4"
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
      >
        <circle
          className="opacity-25"
          cx="12"
          cy="12"
          r="10"
          stroke="currentColor"
          strokeWidth="4"
        ></circle>
        <path
          className="opacity-75"
          fill="currentColor"
          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
        ></path>
      </svg>
      <p className="text-lg font-semibold text-slate-700">
        Construyendo una simulación sobre "{topic}"...
      </p>
      <p className="text-slate-500">
        Aplicando un toque de magia digital, por favor espera.
      </p>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col items-center p-4 sm:p-6 lg:p-8 relative">
      <header className="w-full max-w-7xl mb-6 relative">
        {simulationCode && (
          <button
            onClick={handleNewProject}
            className="absolute top-0 right-0 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 bg-indigo-50 hover:bg-indigo-100 rounded-full transition-colors duration-200"
          >
            <Plus className="w-4 h-4" />
            Nuevo Proyecto
          </button>
        )}
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-900 tracking-tight text-center">
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-sky-500">
            DIDACTILY cody
          </span>
        </h1>
        <p className="mt-2 text-lg text-slate-600 text-center">
          IA que transforma ideas en simulaciones interactivas y las refina
          contigo.
        </p>
      </header>

      <main className="w-full max-w-7xl">
        {!simulationCode && (
          <div className="bg-white shadow-lg rounded-xl border border-slate-200 p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row gap-4">
              <textarea
                value={topic}
                onChange={handleTopicChange}
                placeholder="Escribe un tema, ej: 'Fuerzas de gravedad entre planetas'"
                className="flex-grow p-3 border-2 border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 transition duration-200 resize-none"
                rows={2}
                disabled={isLoading}
              />
              <button
                onClick={() => handleGenerate(topic)}
                disabled={isLoading || !topic.trim()}
                className="inline-flex items-center justify-center px-6 py-3 font-semibold text-white bg-indigo-600 rounded-lg shadow-md hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-slate-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
              >
                {isLoading ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    Generando...
                  </>
                ) : (
                  <>
                    <Wand2 className="w-5 h-5 mr-2" />
                    Generar Simulación
                  </>
                )}
              </button>
            </div>
            {error && (
              <p className="mt-3 text-red-600 bg-red-100 p-3 rounded-lg">
                {error}
              </p>
            )}
          </div>
        )}

        <div className="mt-6">
          {isLoading ? (
            <div className="bg-white shadow-lg rounded-xl border border-slate-200">
              <LoadingScreen topic={currentSimulationTopic} />
            </div>
          ) : simulationCode ? (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
              <div
                className={`lg:col-span-2 bg-white shadow-lg rounded-xl border border-slate-200 min-h-[600px] flex flex-col relative transition-all duration-300
                    ${isMaximized ? "fixed inset-0 w-screen h-screen z-50 rounded-none border-none" : ""}`}
              >
                <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
                  <button
                    onClick={() => setIsMaximized(!isMaximized)}
                    className="p-2 bg-black/40 text-white rounded-full hover:bg-black/60 transition-colors"
                    aria-label={
                      isMaximized
                        ? "Minimizar simulación"
                        : "Maximizar simulación"
                    }
                  >
                    {isMaximized ? (
                      <Minimize className="w-5 h-5" />
                    ) : (
                      <Maximize className="w-5 h-5" />
                    )}
                  </button>
                  {!isMaximized && (
                    <button
                      onClick={() => setIsShareModalOpen(true)}
                      className="p-2 bg-black/40 text-white rounded-full hover:bg-black/60 transition-colors"
                      aria-label="Descargar simulación"
                    >
                      <Download className="w-5 h-5" />
                    </button>
                  )}
                </div>
                <SimulationFrame code={simulationCode} key={simulationCode} />
              </div>
              <div
                className={`lg:col-span-1 bg-white shadow-lg rounded-xl border border-slate-200 flex flex-col ${isMaximized ? "hidden" : ""}`}
              >
                <ChatPanel
                  topic={currentSimulationTopic}
                  messages={chatHistory}
                  onSubmit={handleChatSubmit}
                  isRefining={isRefining}
                />
              </div>
            </div>
          ) : (
            <div className="mt-6 bg-white shadow-lg rounded-xl border border-slate-200 min-h-[500px] flex flex-col justify-center items-center">
              <WelcomeScreen />
            </div>
          )}
        </div>
      </main>

      {simulationCode && (
        <ShareModal
          isOpen={isShareModalOpen}
          onClose={() => setIsShareModalOpen(false)}
          topic={currentSimulationTopic}
          onConfirmDownload={handleDownload}
        />
      )}

      <footer className="w-full max-w-7xl mt-8 text-center text-sm text-slate-500"></footer>
    </div>
  );
};

export default App;
