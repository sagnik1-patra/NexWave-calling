import React from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// 🔹 Pages
import Auth from "./pages/Auth";
import Setup from "./pages/Setup";
import Call from "./pages/Call";
import Log from "./pages/Log";
import NotFound from "./pages/NotFound";

// 🔹 Import sheet utilities
import { processSheetLink } from "@/components/ui/sheetHandler";

const queryClient = new QueryClient();

const App = () => {
  const [sheetUrl, setSheetUrl] = React.useState("");
  const [mode, setMode] = React.useState<"call" | "sms" | "whatsapp">("call");
  const [status, setStatus] = React.useState("");

  const handleRunAutomation = async () => {
    if (!sheetUrl.trim()) {
      setStatus("⚠️ Please enter a valid Google Sheet link first.");
      return;
    }

    setStatus("⏳ Fetching and processing numbers...");
    await processSheetLink(sheetUrl, mode);
    setStatus("✅ Task completed!");
  };

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-black text-white flex flex-col">
            {/* 🔹 Top-level Header (Visible on all pages) */}
            <header className="p-4 text-center border-b border-gray-700 animate-fade-in">
              <h1 className="text-3xl font-bold">📞 Auto Call Hub</h1>
              <p className="text-gray-400 text-sm">
                Smart, Automated Calling & Messaging System
              </p>
            </header>

            {/* 🔹 Main Route Views */}
            <main className="flex-1 p-6 animate-slide-up">
              <Routes>
                <Route path="/" element={<Auth />} />
                <Route path="/call" element={<Call />} />
                <Route path="/log" element={<Log />} />
                <Route path="*" element={<NotFound />} />

                {/* 🚀 New integrated Setup page with sheet automation */}
                <Route
                  path="/setup"
                  element={
                    <div className="space-y-6 max-w-3xl mx-auto text-center">
                      <h2 className="text-2xl font-semibold mb-2 animate-fade-in">
                        ⚙️ Setup Automation
                      </h2>
                      <p className="text-gray-300 mb-4">
                        Paste your Google Sheet link (public access) below to start
                        automatic Call/SMS/WhatsApp operations.
                      </p>

                      {/* Sheet Link Input */}
                      <input
                        type="text"
                        placeholder="Paste your Google Sheet link..."
                        value={sheetUrl}
                        onChange={(e) => setSheetUrl(e.target.value)}
                        className="w-full max-w-lg p-3 rounded-lg text-black outline-none focus:ring-2 focus:ring-blue-400"
                      />

                      {/* Mode Selector */}
                      <div className="flex justify-center gap-3 mt-4">
                        {["call", "sms", "whatsapp"].map((m) => (
                          <button
                            key={m}
                            onClick={() => setMode(m as any)}
                            className={`px-5 py-2 rounded-lg font-semibold transition-all hover:scale-105 ${
                              mode === m
                                ? "bg-green-600"
                                : "bg-gray-700 hover:bg-gray-600"
                            }`}
                          >
                            {m.toUpperCase()}
                          </button>
                        ))}
                      </div>

                      {/* Run Automation Button */}
                      <button
                        onClick={handleRunAutomation}
                        className="bg-blue-600 hover:bg-blue-700 px-6 py-3 rounded-lg font-semibold mt-6 transition-transform hover:scale-105"
                      >
                        Start {mode.toUpperCase()} Automation
                      </button>

                      {/* Status / Feedback */}
                      {status && (
                        <div className="mt-6 text-sm text-gray-300 animate-fade-in-up">
                          {status}
                        </div>
                      )}
                    </div>
                  }
                />
              </Routes>
            </main>

            {/* 🔹 Footer */}
            <footer className="text-center text-gray-500 text-sm py-4 border-t border-gray-800 animate-fade-in">
              Made with ❤️ using React, Tailwind, and Supabase.
            </footer>
          </div>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
