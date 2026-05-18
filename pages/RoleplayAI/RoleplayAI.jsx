function RoleplayAI() {
  _s();
  const [user, setUser] = useState(null);
  const [step, setStep] = useState("pick_universe");
  const [selectedUniverse, setSelectedUniverse] = useState(null);
  const [selectedCharacter, setSelectedCharacter] = useState("");
  const [customRP, setCustomRP] = useState("");
  const [aiCharacter, setAiCharacter] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isInitializing, setIsInitializing] = useState(false);
  const [savedSessions, setSavedSessions] = useState([]);
  const [showSessions, setShowSessions] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [currentSessionId, setCurrentSessionId] = useState(null);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const messagesEndRef = useRef(null);
  useEffect(() => {
    base44.auth.me().then((u) => {
      setUser(u);
      loadSessions(u.id);
    }).catch(() => {
    });
  }, []);
  const loadSessions = async (userId) => {
    const sessions = await base44.entities.RoleplaySession.filter({ user_id: userId }, "-updated_date", 20);
    setSavedSessions(sessions);
  };
  const saveSession = async () => {
    if (!aiCharacter || messages.length === 0) return;
    setIsSaving(true);
    const title = selectedUniverse ? `${selectedUniverse.name} — ${selectedCharacter || "Custom"} & ${aiCharacter.name}` : `Custom RP — ${aiCharacter.name}`;
    const data = {
      user_id: user.id,
      title,
      universe_id: selectedUniverse?.id || null,
      universe_name: selectedUniverse?.name || null,
      player_character: selectedCharacter || null,
      ai_character: aiCharacter,
      custom_scenario: customRP || null,
      messages
    };
    if (currentSessionId) {
      await base44.entities.RoleplaySession.update(currentSessionId, data);
    } else {
      const saved = await base44.entities.RoleplaySession.create(data);
      setCurrentSessionId(saved.id);
    }
    await loadSessions(user.id);
    setIsSaving(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 2e3);
  };
  const resumeSession = (session) => {
    const universe = UNIVERSES.find((u) => u.id === session.universe_id) || null;
    setSelectedUniverse(universe);
    setSelectedCharacter(session.player_character || "");
    setCustomRP(session.custom_scenario || "");
    setAiCharacter(session.ai_character);
    setMessages(session.messages || []);
    setCurrentSessionId(session.id);
    setShowSessions(false);
    setStep("playing");
  };
  const deleteSession = async (sessionId, e) => {
    e.stopPropagation();
    await base44.entities.RoleplaySession.delete(sessionId);
    setSavedSessions((prev) => prev.filter((s) => s.id !== sessionId));
  };
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);
  const initializeRP = async (playerChar, universe, customScenario = null) => {
    setIsInitializing(true);
    const prompt = customScenario ? universe ? `You are an AI roleplaying as a character from the ${universe.name} universe. The user described their RP idea as: "${customScenario}". 
           Pick the most fitting ${universe.name} character to play. 
           Respond with JSON: { "name": "character name", "description": "brief character description", "opening": "your opening line to start the roleplay, 2-3 sentences, in character and immersive" }` : `You are an AI roleplaying as a character in a custom scenario. The scenario is: "${customScenario}". 
           Pick an interesting character to play (can be an original character or one that fits the scenario). 
           Respond with JSON: { "name": "character name", "description": "brief character description", "opening": "your opening line to start the roleplay" }` : `You are an AI that will roleplay as a character from the ${universe.name} universe. 
         The user is playing as: ${playerChar}. 
         Pick the most interesting and compatible character to play alongside ${playerChar} from the ${universe.name} universe. 
         Consider the character dynamics and story potential. Do NOT pick ${playerChar}.
         Respond with JSON: { "name": "character name", "description": "brief character description", "opening": "your opening line to start the roleplay, written in character, immersive and engaging, 2-3 sentences" }`;
    const result = await base44.integrations.Core.InvokeLLM({
      prompt,
      response_json_schema: {
        type: "object",
        properties: {
          name: { type: "string" },
          description: { type: "string" },
          opening: { type: "string" }
        }
      }
    });
    setAiCharacter(result);
    const openingMsg = { role: "assistant", content: result.opening, aiName: result.name };
    setMessages([openingMsg]);
    setStep("playing");
    setIsInitializing(false);
  };
  const handleSend = async () => {
    if (!input.trim() || isLoading) return;
    const userMsg = input.trim();
    setInput("");
    const newMessages = [...messages, { role: "user", content: userMsg }];
    setMessages(newMessages);
    setIsLoading(true);
    const universe = selectedUniverse;
    const context = newMessages.map((m) => `${m.role === "user" ? selectedCharacter || "Player" : aiCharacter?.name}: ${m.content}`).join("\n");
    const prompt = universe ? `You are roleplaying as ${aiCharacter?.name} from ${universe.name}. Stay completely in character. 
         The user is playing as ${selectedCharacter}.
         
         Conversation so far:
         ${context}
         
         Continue the roleplay as ${aiCharacter?.name}. Be immersive, creative, and true to the character. 
         Keep your response to 2-4 sentences. Do not break character.` : `You are roleplaying as ${aiCharacter?.name} in a custom scenario: "${customRP}".
         Stay completely in character.
         
         Conversation so far:
         ${context}
         
         Continue the roleplay. Be immersive and creative. Keep your response to 2-4 sentences.`;
    const response = await base44.integrations.Core.InvokeLLM({ prompt });
    setMessages((prev) => [...prev, { role: "assistant", content: response, aiName: aiCharacter?.name }]);
    setIsLoading(false);
  };
  const reset = () => {
    setStep("pick_universe");
    setSelectedUniverse(null);
    setSelectedCharacter("");
    setCustomRP("");
    setAiCharacter(null);
    setMessages([]);
    setInput("");
    setCurrentSessionId(null);
  };
  if (!user) return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(Loader2, { className: "w-6 h-6 animate-spin text-purple-500" }, void 0, false, {
    fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
    lineNumber: 269,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
    lineNumber: 268,
    columnNumber: 5
  }, this);
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-indigo-50 p-4 md:p-6", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-3xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3 mb-6", children: [
      step !== "pick_universe" && /* @__PURE__ */ jsxDEV("button", { onClick: reset, className: "p-2 rounded-full hover:bg-white/80 transition-colors text-gray-500", children: /* @__PURE__ */ jsxDEV(ChevronLeft, { className: "w-5 h-5" }, void 0, false, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 281,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 280,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxDEV(Wand2, { className: "w-5 h-5 text-white" }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 286,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 285,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("h1", { className: "text-xl font-bold text-gray-900", children: "Roleplay AI" }, void 0, false, {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 289,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-500", children: [
            step === "pick_universe" && "Choose your universe",
            step === "pick_character" && `${selectedUniverse?.name} — Pick your character`,
            step === "custom_rp" && "Describe your scenario",
            step === "playing" && `Playing as ${selectedCharacter || "you"} · AI is ${aiCharacter?.name}`
          ] }, void 0, true, {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 290,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 288,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 284,
        columnNumber: 11
      }, this),
      step === "playing" && /* @__PURE__ */ jsxDEV("div", { className: "ml-auto flex items-center gap-2", children: [
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            onClick: saveSession,
            disabled: isSaving,
            className: "flex items-center gap-1 text-xs text-gray-500 hover:text-purple-600 transition-colors disabled:opacity-50",
            children: [
              isSaving ? /* @__PURE__ */ jsxDEV(Loader2, { className: "w-3.5 h-3.5 animate-spin" }, void 0, false, {
                fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                lineNumber: 305,
                columnNumber: 29
              }, this) : /* @__PURE__ */ jsxDEV(Save, { className: "w-3.5 h-3.5" }, void 0, false, {
                fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                lineNumber: 305,
                columnNumber: 80
              }, this),
              saveSuccess ? "Saved!" : isSaving ? "Saving..." : "Save"
            ]
          },
          void 0,
          true,
          {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 300,
            columnNumber: 15
          },
          this
        ),
        /* @__PURE__ */ jsxDEV("button", { onClick: reset, className: "flex items-center gap-1 text-xs text-gray-500 hover:text-purple-600 transition-colors", children: [
          /* @__PURE__ */ jsxDEV(RefreshCw, { className: "w-3.5 h-3.5" }, void 0, false, {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 309,
            columnNumber: 17
          }, this),
          " New RP"
        ] }, void 0, true, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 308,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 299,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
      lineNumber: 278,
      columnNumber: 9
    }, this),
    showSessions && /* @__PURE__ */ jsxDEV("div", { className: "fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4", children: /* @__PURE__ */ jsxDEV("div", { className: "bg-white rounded-2xl shadow-2xl w-full max-w-md max-h-[80vh] flex flex-col", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between p-4 border-b", children: [
        /* @__PURE__ */ jsxDEV("h2", { className: "font-bold text-gray-900 flex items-center gap-2", children: [
          /* @__PURE__ */ jsxDEV(FolderOpen, { className: "w-5 h-5 text-purple-500" }, void 0, false, {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 320,
            columnNumber: 81
          }, this),
          " Saved Sessions"
        ] }, void 0, true, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 320,
          columnNumber: 17
        }, this),
        /* @__PURE__ */ jsxDEV("button", { onClick: () => setShowSessions(false), className: "p-1 rounded-full hover:bg-gray-100", children: /* @__PURE__ */ jsxDEV(X, { className: "w-4 h-4" }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 321,
          columnNumber: 111
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 321,
          columnNumber: 17
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 319,
        columnNumber: 15
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "overflow-y-auto flex-1 p-3 space-y-2", children: savedSessions.length === 0 ? /* @__PURE__ */ jsxDEV("p", { className: "text-center text-gray-400 py-8 text-sm", children: "No saved sessions yet." }, void 0, false, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 325,
        columnNumber: 15
      }, this) : savedSessions.map(
        (session) => /* @__PURE__ */ jsxDEV(
          "button",
          {
            onClick: () => resumeSession(session),
            className: "w-full text-left p-3 rounded-xl border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all group",
            children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-start justify-between gap-2", children: [
              /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxDEV("p", { className: "font-semibold text-gray-900 text-sm truncate", children: session.title }, void 0, false, {
                  fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                  lineNumber: 334,
                  columnNumber: 25
                }, this),
                /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-400 mt-0.5", children: [
                  session.messages?.length || 0,
                  " messages · ",
                  new Date(session.updated_date).toLocaleDateString()
                ] }, void 0, true, {
                  fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                  lineNumber: 335,
                  columnNumber: 25
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                lineNumber: 333,
                columnNumber: 23
              }, this),
              /* @__PURE__ */ jsxDEV(
                "button",
                {
                  onClick: (e) => deleteSession(session.id, e),
                  className: "opacity-0 group-hover:opacity-100 p-1 rounded-full hover:bg-red-100 text-red-400 transition-all",
                  children: /* @__PURE__ */ jsxDEV(Trash2, { className: "w-3.5 h-3.5" }, void 0, false, {
                    fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                    lineNumber: 341,
                    columnNumber: 25
                  }, this)
                },
                void 0,
                false,
                {
                  fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                  lineNumber: 337,
                  columnNumber: 23
                },
                this
              )
            ] }, void 0, true, {
              fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
              lineNumber: 332,
              columnNumber: 21
            }, this)
          },
          session.id,
          false,
          {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 327,
            columnNumber: 15
          },
          this
        )
      ) }, void 0, false, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 323,
        columnNumber: 15
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
      lineNumber: 318,
      columnNumber: 13
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
      lineNumber: 317,
      columnNumber: 9
    }, this),
    step === "pick_universe" && /* @__PURE__ */ jsxDEV("div", { children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between mb-6", children: [
        /* @__PURE__ */ jsxDEV("p", { className: "text-gray-600", children: "Choose your roleplay universe or create your own!" }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 355,
          columnNumber: 15
        }, this),
        savedSessions.length > 0 && /* @__PURE__ */ jsxDEV(
          "button",
          {
            onClick: () => setShowSessions(true),
            className: "flex items-center gap-1.5 text-sm text-purple-600 hover:text-purple-800 font-medium bg-purple-50 hover:bg-purple-100 px-3 py-1.5 rounded-lg transition-all",
            children: [
              /* @__PURE__ */ jsxDEV(FolderOpen, { className: "w-4 h-4" }, void 0, false, {
                fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                lineNumber: 361,
                columnNumber: 19
              }, this),
              "Load Session (",
              savedSessions.length,
              ")"
            ]
          },
          void 0,
          true,
          {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 357,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, true, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 354,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "grid sm:grid-cols-2 gap-3 mb-4", children: UNIVERSES.map(
        (u) => /* @__PURE__ */ jsxDEV(
          "div",
          {
            className: `rounded-xl border-2 ${u.bg} hover:shadow-md transition-all`,
            children: [
              /* @__PURE__ */ jsxDEV(
                "button",
                {
                  onClick: () => {
                    setSelectedUniverse(u);
                    setStep("pick_character");
                  },
                  className: "text-left p-4 w-full",
                  children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3 mb-2", children: [
                      /* @__PURE__ */ jsxDEV("span", { className: "text-2xl", children: u.emoji }, void 0, false, {
                        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                        lineNumber: 377,
                        columnNumber: 23
                      }, this),
                      /* @__PURE__ */ jsxDEV("span", { className: "font-bold text-gray-900", children: u.name }, void 0, false, {
                        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                        lineNumber: 378,
                        columnNumber: 23
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                      lineNumber: 376,
                      columnNumber: 21
                    }, this),
                    /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-600 mb-3", children: u.description }, void 0, false, {
                      fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                      lineNumber: 380,
                      columnNumber: 21
                    }, this)
                  ]
                },
                void 0,
                true,
                {
                  fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                  lineNumber: 372,
                  columnNumber: 19
                },
                this
              ),
              /* @__PURE__ */ jsxDEV("div", { className: "px-4 pb-3 -mt-2 flex gap-2", children: [
                /* @__PURE__ */ jsxDEV(
                  "button",
                  {
                    onClick: () => {
                      setSelectedUniverse(u);
                      setStep("pick_character");
                    },
                    className: "flex-1 text-xs py-1.5 px-2 rounded-lg bg-white/80 border border-gray-200 text-gray-700 hover:bg-white font-medium transition-all",
                    children: "Pick a character"
                  },
                  void 0,
                  false,
                  {
                    fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                    lineNumber: 383,
                    columnNumber: 21
                  },
                  this
                ),
                /* @__PURE__ */ jsxDEV(
                  "button",
                  {
                    onClick: () => {
                      setSelectedUniverse(u);
                      setStep("custom_rp");
                    },
                    className: "flex-1 text-xs py-1.5 px-2 rounded-lg bg-white/80 border border-purple-200 text-purple-700 hover:bg-purple-50 font-medium transition-all flex items-center justify-center gap-1",
                    children: [
                      /* @__PURE__ */ jsxDEV(Sparkles, { className: "w-3 h-3" }, void 0, false, {
                        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                        lineNumber: 393,
                        columnNumber: 23
                      }, this),
                      " Tell me your RP"
                    ]
                  },
                  void 0,
                  true,
                  {
                    fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                    lineNumber: 389,
                    columnNumber: 21
                  },
                  this
                )
              ] }, void 0, true, {
                fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                lineNumber: 382,
                columnNumber: 19
              }, this)
            ]
          },
          u.id,
          true,
          {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 368,
            columnNumber: 13
          },
          this
        )
      ) }, void 0, false, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 366,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV(
        "button",
        {
          onClick: () => {
            setSelectedUniverse(null);
            setStep("custom_rp");
          },
          className: "w-full p-4 rounded-xl border-2 border-dashed border-purple-300 bg-purple-50 hover:bg-purple-100 hover:border-purple-400 transition-all text-purple-700 font-semibold flex items-center justify-center gap-2",
          children: [
            /* @__PURE__ */ jsxDEV(Sparkles, { className: "w-4 h-4" }, void 0, false, {
              fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
              lineNumber: 403,
              columnNumber: 15
            }, this),
            "Or create a fully custom scenario"
          ]
        },
        void 0,
        true,
        {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 399,
          columnNumber: 13
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
      lineNumber: 353,
      columnNumber: 9
    }, this),
    step === "pick_character" && selectedUniverse && /* @__PURE__ */ jsxDEV("div", { children: [
      /* @__PURE__ */ jsxDEV("div", { className: "text-center mb-6", children: [
        /* @__PURE__ */ jsxDEV("span", { className: "text-4xl", children: selectedUniverse.emoji }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 413,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("h2", { className: "text-lg font-bold text-gray-900 mt-2", children: "Choose your character" }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 414,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500", children: "The AI will pick its own character to play with you!" }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 415,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 412,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-2 sm:grid-cols-3 gap-2 mb-4", children: selectedUniverse.characters.map(
        (char) => /* @__PURE__ */ jsxDEV(
          "button",
          {
            onClick: () => setSelectedCharacter(char),
            className: `px-3 py-2.5 rounded-xl border-2 text-sm font-medium transition-all ${selectedCharacter === char ? "border-purple-500 bg-purple-100 text-purple-800" : "border-gray-200 bg-white text-gray-700 hover:border-purple-300 hover:bg-purple-50"}`,
            children: [
              /* @__PURE__ */ jsxDEV(User, { className: "w-3 h-3 inline mr-1 opacity-60" }, void 0, false, {
                fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
                lineNumber: 428,
                columnNumber: 19
              }, this),
              char
            ]
          },
          char,
          true,
          {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 419,
            columnNumber: 13
          },
          this
        )
      ) }, void 0, false, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 417,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "mb-4", children: [
        /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-500 mb-1.5 font-medium", children: "Or type a custom character name:" }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 434,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV(
          "input",
          {
            className: "w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400",
            placeholder: "Enter any character name...",
            value: selectedCharacter,
            onChange: (e) => setSelectedCharacter(e.target.value)
          },
          void 0,
          false,
          {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 435,
            columnNumber: 15
          },
          this
        )
      ] }, void 0, true, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 433,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV(
        Button,
        {
          disabled: !selectedCharacter || isInitializing,
          onClick: () => initializeRP(selectedCharacter, selectedUniverse),
          className: "w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 h-11",
          children: isInitializing ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
            /* @__PURE__ */ jsxDEV(Loader2, { className: "w-4 h-4 animate-spin mr-2" }, void 0, false, {
              fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
              lineNumber: 448,
              columnNumber: 15
            }, this),
            "Setting up your adventure..."
          ] }, void 0, true, {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 448,
            columnNumber: 13
          }, this) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
            /* @__PURE__ */ jsxDEV(Wand2, { className: "w-4 h-4 mr-2" }, void 0, false, {
              fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
              lineNumber: 450,
              columnNumber: 15
            }, this),
            "Start Roleplay as ",
            selectedCharacter || "..."
          ] }, void 0, true, {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 450,
            columnNumber: 13
          }, this)
        },
        void 0,
        false,
        {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 442,
          columnNumber: 13
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
      lineNumber: 411,
      columnNumber: 9
    }, this),
    step === "custom_rp" && /* @__PURE__ */ jsxDEV("div", { children: [
      /* @__PURE__ */ jsxDEV("div", { className: "text-center mb-6", children: [
        selectedUniverse ? /* @__PURE__ */ jsxDEV("span", { className: "text-4xl", children: selectedUniverse.emoji }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 461,
          columnNumber: 13
        }, this) : /* @__PURE__ */ jsxDEV("span", { className: "text-4xl", children: "✨" }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 463,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("h2", { className: "text-lg font-bold text-gray-900 mt-2", children: selectedUniverse ? `Your ${selectedUniverse.name} RP` : "Describe your scenario" }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 465,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500", children: selectedUniverse ? `Tell the AI what kind of ${selectedUniverse.name} roleplay you want — it'll set the scene!` : "Tell the AI what kind of roleplay you want — it'll set the scene!" }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 468,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 459,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV(
        "textarea",
        {
          className: "w-full border border-gray-300 rounded-xl px-4 py-3 text-sm min-h-[120px] focus:outline-none focus:ring-2 focus:ring-purple-400 resize-none",
          placeholder: "e.g. Medieval fantasy quest, space exploration, detective mystery, post-apocalyptic survival...",
          value: customRP,
          onChange: (e) => setCustomRP(e.target.value)
        },
        void 0,
        false,
        {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 474,
          columnNumber: 13
        },
        this
      ),
      /* @__PURE__ */ jsxDEV(
        Button,
        {
          disabled: !customRP.trim() || isInitializing,
          onClick: () => initializeRP(null, selectedUniverse, customRP),
          className: "w-full mt-4 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 h-11",
          children: isInitializing ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
            /* @__PURE__ */ jsxDEV(Loader2, { className: "w-4 h-4 animate-spin mr-2" }, void 0, false, {
              fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
              lineNumber: 486,
              columnNumber: 15
            }, this),
            "Creating your scenario..."
          ] }, void 0, true, {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 486,
            columnNumber: 13
          }, this) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
            /* @__PURE__ */ jsxDEV(Sparkles, { className: "w-4 h-4 mr-2" }, void 0, false, {
              fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
              lineNumber: 488,
              columnNumber: 15
            }, this),
            "Start Custom Roleplay"
          ] }, void 0, true, {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 488,
            columnNumber: 13
          }, this)
        },
        void 0,
        false,
        {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 480,
          columnNumber: 13
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
      lineNumber: 458,
      columnNumber: 9
    }, this),
    step === "playing" && aiCharacter && /* @__PURE__ */ jsxDEV("div", { className: "bg-white rounded-2xl shadow-sm border border-purple-100 overflow-hidden flex flex-col", style: { height: "calc(100vh - 200px)", minHeight: 400 }, children: [
      /* @__PURE__ */ jsxDEV("div", { className: "px-4 py-3 bg-gradient-to-r from-purple-50 to-pink-50 border-b border-purple-100 flex items-center gap-3", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-9 h-9 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow", children: aiCharacter.name[0] }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 499,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV("p", { className: "font-bold text-gray-900 text-sm", children: aiCharacter.name }, void 0, false, {
              fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
              lineNumber: 504,
              columnNumber: 19
            }, this),
            selectedUniverse && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-purple-100 text-purple-700 text-xs border-0", children: selectedUniverse.name }, void 0, false, {
              fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
              lineNumber: 505,
              columnNumber: 40
            }, this),
            !selectedUniverse && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-pink-100 text-pink-700 text-xs border-0", children: "Custom RP" }, void 0, false, {
              fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
              lineNumber: 506,
              columnNumber: 41
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 503,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-500", children: aiCharacter.description }, void 0, false, {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 508,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 502,
          columnNumber: 15
        }, this),
        selectedCharacter && /* @__PURE__ */ jsxDEV("div", { className: "ml-auto text-xs text-gray-500 bg-white border border-gray-200 px-2 py-1 rounded-full", children: [
          "You: ",
          /* @__PURE__ */ jsxDEV("span", { className: "font-semibold text-gray-700", children: selectedCharacter }, void 0, false, {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 512,
            columnNumber: 24
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 511,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 498,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex-1 overflow-y-auto", children: [
        messages.map((msg, i) => /* @__PURE__ */ jsxDEV(MessageBubble, { msg }, i, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 519,
          columnNumber: 41
        }, this)),
        isLoading && /* @__PURE__ */ jsxDEV("div", { className: "flex gap-3 px-4 py-4 bg-gray-50", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "w-8 h-8 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold", children: aiCharacter.name[0] }, void 0, false, {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 522,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-1 pt-2", children: [0, 1, 2].map(
            (i) => /* @__PURE__ */ jsxDEV("div", { className: "w-2 h-2 rounded-full bg-purple-400 animate-bounce", style: { animationDelay: `${i * 0.15}s` } }, i, false, {
              fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
              lineNumber: 527,
              columnNumber: 17
            }, this)
          ) }, void 0, false, {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 525,
            columnNumber: 19
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 521,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { ref: messagesEndRef }, void 0, false, {
          fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
          lineNumber: 532,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 518,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "p-3 border-t border-purple-100 bg-white", children: /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2 items-end", children: [
        /* @__PURE__ */ jsxDEV(
          "textarea",
          {
            value: input,
            onChange: (e) => setInput(e.target.value),
            onKeyDown: (e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSend();
              }
            },
            placeholder: `Reply as ${selectedCharacter || "yourself"}...`,
            rows: 2,
            className: "flex-1 resize-none border border-purple-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400 min-h-[48px] max-h-[100px]",
            disabled: isLoading
          },
          void 0,
          false,
          {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 538,
            columnNumber: 17
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          Button,
          {
            onClick: handleSend,
            disabled: !input.trim() || isLoading,
            className: "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 h-10 px-4 self-end",
            children: /* @__PURE__ */ jsxDEV(Send, { className: "w-4 h-4" }, void 0, false, {
              fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
              lineNumber: 552,
              columnNumber: 19
            }, this)
          },
          void 0,
          false,
          {
            fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
            lineNumber: 547,
            columnNumber: 17
          },
          this
        )
      ] }, void 0, true, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 537,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
        lineNumber: 536,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
      lineNumber: 496,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
    lineNumber: 275,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/RoleplayAI.jsx?raw=",
    lineNumber: 274,
    columnNumber: 5
  }, this);
}