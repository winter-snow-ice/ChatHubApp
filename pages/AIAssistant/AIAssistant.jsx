function AIAssistant() {
  _s2();
  const [user, setUser] = useState(null);
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [aiBlocked, setAiBlocked] = useState(false);
  const [creditLimit, setCreditLimit] = useState(DEFAULT_CREDIT_LIMIT);
  const [creditsUsed, setCreditsUsed] = useState(0);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);
  useEffect(() => {
    const fetchUser = async () => {
      const [currentUser, settings] = await Promise.all(
        [
          base44.auth.me(),
          base44.entities.PremiumSettings.list().then((list) => list[0] || {})
        ]
      );
      setUser(currentUser);
      setCreditsUsed(currentUser?.ai_credits_used || 0);
      setAiBlocked(!!settings.ai_globally_blocked);
      setCreditLimit(settings.ai_user_credit_limit ?? DEFAULT_CREDIT_LIMIT);
      if (currentUser?.is_premium) {
        const userConvos = await base44.entities.AIConversation.filter({ user_id: currentUser.id }, "-created_date");
        setConversations(userConvos);
      }
    };
    fetchUser();
  }, []);
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);
  const userCreditExhausted = creditsUsed >= creditLimit;
  const canUseAI = user?.is_premium && !aiBlocked && !userCreditExhausted;
  const handleSend = async () => {
    if (!input.trim() || isLoading || !canUseAI) return;
    const userMessage = input.trim();
    setInput("");
    const newUserMsg = { role: "user", content: userMessage, timestamp: (/* @__PURE__ */ new Date()).toISOString() };
    const updatedMessages = [...messages, newUserMsg];
    setMessages(updatedMessages);
    setIsLoading(true);
    const response = await base44.integrations.Core.InvokeLLM({
      prompt: userMessage,
      add_context_from_internet: true
    });
    const assistantMsg = { role: "assistant", content: response, timestamp: (/* @__PURE__ */ new Date()).toISOString() };
    const finalMessages = [...updatedMessages, assistantMsg];
    setMessages(finalMessages);
    setIsLoading(false);
    const newCount = creditsUsed + 1;
    setCreditsUsed(newCount);
    await base44.auth.updateMe({ ai_credits_used: newCount });
    if (activeConversation) {
      const updated = await base44.entities.AIConversation.update(activeConversation.id, { messages: finalMessages });
      setConversations((prev) => prev.map((c) => c.id === updated.id ? updated : c));
    } else {
      const title = userMessage.substring(0, 50) + (userMessage.length > 50 ? "..." : "");
      const newConvo = await base44.entities.AIConversation.create({ user_id: user.id, title, messages: finalMessages });
      setActiveConversation(newConvo);
      setConversations((prev) => [newConvo, ...prev]);
    }
  };
  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };
  const startNew = () => {
    setActiveConversation(null);
    setMessages([]);
  };
  const loadConvo = (convo) => {
    setActiveConversation(convo);
    setMessages(convo.messages || []);
  };
  const deleteConvo = async (e, convoId) => {
    e.stopPropagation();
    await base44.entities.AIConversation.delete(convoId);
    setConversations((prev) => prev.filter((c) => c.id !== convoId));
    if (activeConversation?.id === convoId) startNew();
  };
  if (!user) return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(Loader2, { className: "w-6 h-6 animate-spin text-purple-500" }, void 0, false, {
    fileName: "/app/src/pages/AIAssistant.jsx?raw=",
    lineNumber: 196,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/AIAssistant.jsx?raw=",
    lineNumber: 195,
    columnNumber: 5
  }, this);
  return /* @__PURE__ */ jsxDEV("div", { className: "h-screen flex bg-white dark:bg-gray-900 overflow-hidden", children: [
    user?.is_premium && /* @__PURE__ */ jsxDEV("div", { className: `${sidebarOpen ? "w-64" : "w-0"} transition-all duration-300 overflow-hidden flex-shrink-0 bg-gray-900 dark:bg-gray-950 flex flex-col`, children: [
      /* @__PURE__ */ jsxDEV("div", { className: "p-3 border-b border-gray-700", children: /* @__PURE__ */ jsxDEV(Button, { onClick: startNew, className: "w-full justify-start gap-2 bg-transparent border border-gray-600 hover:bg-gray-700 text-white h-10", children: [
        /* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4" }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 207,
          columnNumber: 15
        }, this),
        " New Chat"
      ] }, void 0, true, {
        fileName: "/app/src/pages/AIAssistant.jsx?raw=",
        lineNumber: 206,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/AIAssistant.jsx?raw=",
        lineNumber: 205,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex-1 overflow-y-auto py-2 px-2 space-y-1", children: conversations.map(
        (convo) => /* @__PURE__ */ jsxDEV(
          "button",
          {
            onClick: () => loadConvo(convo),
            className: `w-full text-left px-3 py-2.5 rounded-lg text-sm text-gray-300 hover:bg-gray-700 transition-colors flex items-center justify-between group ${activeConversation?.id === convo.id ? "bg-gray-700" : ""}`,
            children: [
              /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 min-w-0", children: [
                /* @__PURE__ */ jsxDEV(MessageSquare, { className: "w-3.5 h-3.5 flex-shrink-0 opacity-60" }, void 0, false, {
                  fileName: "/app/src/pages/AIAssistant.jsx?raw=",
                  lineNumber: 218,
                  columnNumber: 19
                }, this),
                /* @__PURE__ */ jsxDEV("span", { className: "truncate", children: convo.title }, void 0, false, {
                  fileName: "/app/src/pages/AIAssistant.jsx?raw=",
                  lineNumber: 219,
                  columnNumber: 19
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/AIAssistant.jsx?raw=",
                lineNumber: 217,
                columnNumber: 17
              }, this),
              /* @__PURE__ */ jsxDEV("button", { onClick: (e) => deleteConvo(e, convo.id), className: "opacity-0 group-hover:opacity-100 text-gray-500 hover:text-red-400 flex-shrink-0 ml-1", children: /* @__PURE__ */ jsxDEV(Trash2, { className: "w-3 h-3" }, void 0, false, {
                fileName: "/app/src/pages/AIAssistant.jsx?raw=",
                lineNumber: 222,
                columnNumber: 19
              }, this) }, void 0, false, {
                fileName: "/app/src/pages/AIAssistant.jsx?raw=",
                lineNumber: 221,
                columnNumber: 17
              }, this)
            ]
          },
          convo.id,
          true,
          {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 212,
            columnNumber: 11
          },
          this
        )
      ) }, void 0, false, {
        fileName: "/app/src/pages/AIAssistant.jsx?raw=",
        lineNumber: 210,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "p-3 border-t border-gray-700", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 text-xs text-gray-400", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-6 h-6 rounded-full bg-purple-600 flex items-center justify-center text-white text-xs font-bold", children: user.full_name?.[0] || "U" }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 229,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("span", { className: "truncate", children: user.username || user.email }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 232,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV(Badge, { className: "bg-yellow-500 text-white text-xs px-1 py-0 ml-auto flex-shrink-0", children: "PRO" }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 233,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/AIAssistant.jsx?raw=",
        lineNumber: 228,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/AIAssistant.jsx?raw=",
        lineNumber: 227,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/AIAssistant.jsx?raw=",
      lineNumber: 204,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "flex-1 flex flex-col min-w-0", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "border-b border-gray-200 dark:border-gray-700 px-4 py-3 flex items-center gap-3 bg-white dark:bg-gray-900", children: [
        user?.is_premium && /* @__PURE__ */ jsxDEV("button", { onClick: () => setSidebarOpen(!sidebarOpen), className: "p-1.5 rounded hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-gray-500", children: sidebarOpen ? /* @__PURE__ */ jsxDEV(ChevronLeft, { className: "w-4 h-4" }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 245,
          columnNumber: 30
        }, this) : /* @__PURE__ */ jsxDEV(ChevronRight, { className: "w-4 h-4" }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 245,
          columnNumber: 68
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 244,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "w-7 h-7 rounded-full bg-green-600 flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(Bot, { className: "w-4 h-4 text-white" }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 250,
            columnNumber: 15
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 249,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("span", { className: "font-semibold text-gray-900 dark:text-white", children: "ChatHub AI" }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 252,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV(Badge, { className: "bg-green-100 text-green-700 text-xs border-0", children: [
            /* @__PURE__ */ jsxDEV(Globe, { className: "w-2.5 h-2.5 mr-1" }, void 0, false, {
              fileName: "/app/src/pages/AIAssistant.jsx?raw=",
              lineNumber: 254,
              columnNumber: 15
            }, this),
            "Web Access"
          ] }, void 0, true, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 253,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 248,
          columnNumber: 11
        }, this),
        user?.is_premium && /* @__PURE__ */ jsxDEV("span", { className: "ml-auto text-xs text-gray-400", children: creditLimit - creditsUsed > 0 ? `${creditLimit - creditsUsed} AI messages left` : "Limit reached" }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 259,
          columnNumber: 11
        }, this),
        !user?.is_premium && /* @__PURE__ */ jsxDEV(Badge, { className: "ml-auto bg-yellow-500 text-white", children: [
          /* @__PURE__ */ jsxDEV(Crown, { className: "w-3 h-3 mr-1" }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 265,
            columnNumber: 15
          }, this),
          " Premium Only"
        ] }, void 0, true, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 264,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/AIAssistant.jsx?raw=",
        lineNumber: 242,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex-1 overflow-y-auto", children: messages.length === 0 ? /* @__PURE__ */ jsxDEV("div", { className: "h-full flex flex-col items-center justify-center px-4", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-16 h-16 rounded-full bg-green-600 flex items-center justify-center mb-6 shadow-lg", children: /* @__PURE__ */ jsxDEV(Sparkles, { className: "w-8 h-8 text-white" }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 275,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 274,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("h2", { className: "text-2xl font-bold text-gray-900 dark:text-white mb-2", children: "How can I help you today?" }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 277,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500 dark:text-gray-400 text-center max-w-sm mb-8", children: "I have access to real-time internet data. Ask me anything!" }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 278,
          columnNumber: 15
        }, this),
        !user?.is_premium && /* @__PURE__ */ jsxDEV("div", { className: "bg-yellow-50 border border-yellow-200 rounded-xl p-6 max-w-md text-center", children: [
          /* @__PURE__ */ jsxDEV(Crown, { className: "w-8 h-8 text-yellow-500 mx-auto mb-2" }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 283,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "font-semibold text-gray-800 mb-1", children: "Premium Feature" }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 284,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-600 mb-4", children: "Upgrade to Premium to unlock the AI Assistant!" }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 285,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV(PremiumButton, { user, onUpgradeSuccess: () => window.location.reload() }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 286,
            columnNumber: 19
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 282,
          columnNumber: 13
        }, this),
        user?.is_premium && aiBlocked && /* @__PURE__ */ jsxDEV("div", { className: "bg-red-50 border border-red-200 rounded-xl p-6 max-w-md text-center", children: [
          /* @__PURE__ */ jsxDEV(Bot, { className: "w-8 h-8 text-red-400 mx-auto mb-2" }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 291,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "font-semibold text-gray-800 mb-1", children: "AI Temporarily Unavailable" }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 292,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-600", children: "The AI service is currently unavailable. The owner has run out of integration credits. Please check back later." }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 293,
            columnNumber: 19
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 290,
          columnNumber: 13
        }, this),
        user?.is_premium && !aiBlocked && userCreditExhausted && /* @__PURE__ */ jsxDEV("div", { className: "bg-orange-50 border border-orange-200 rounded-xl p-6 max-w-md text-center", children: [
          /* @__PURE__ */ jsxDEV(Bot, { className: "w-8 h-8 text-orange-400 mx-auto mb-2" }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 298,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "font-semibold text-gray-800 mb-1", children: "You've Reached Your AI Limit" }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 299,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-600", children: [
            "You've used all ",
            creditLimit,
            " of your AI messages. Contact an admin to have your limit reset."
          ] }, void 0, true, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 300,
            columnNumber: 19
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 297,
          columnNumber: 13
        }, this),
        user?.is_premium && /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-2 gap-3 max-w-lg w-full", children: [
          "Explain a chess opening strategy",
          "What are the latest chess news?",
          "Help me improve my endgame",
          "Analyze this position: e4 e5 Nf3"
        ].map(
          (suggestion) => /* @__PURE__ */ jsxDEV(
            "button",
            {
              onClick: () => setInput(suggestion),
              className: "text-left p-3 rounded-xl border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-sm text-gray-700 dark:text-gray-300 transition-colors",
              children: suggestion
            },
            suggestion,
            false,
            {
              fileName: "/app/src/pages/AIAssistant.jsx?raw=",
              lineNumber: 311,
              columnNumber: 15
            },
            this
          )
        ) }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 304,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/AIAssistant.jsx?raw=",
        lineNumber: 273,
        columnNumber: 11
      }, this) : /* @__PURE__ */ jsxDEV("div", { className: "max-w-3xl mx-auto", children: [
        messages.map((msg, idx) => /* @__PURE__ */ jsxDEV(MessageBubble, { msg }, idx, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 324,
          columnNumber: 43
        }, this)),
        isLoading && /* @__PURE__ */ jsxDEV("div", { className: "flex gap-4 px-4 py-6 bg-gray-50 dark:bg-gray-800/40", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "w-8 h-8 rounded-full bg-green-600 flex items-center justify-center flex-shrink-0", children: /* @__PURE__ */ jsxDEV(Bot, { className: "w-4 h-4 text-white" }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 328,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 327,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 pt-1", children: /* @__PURE__ */ jsxDEV("div", { className: "flex gap-1", children: [0, 1, 2].map(
            (i) => /* @__PURE__ */ jsxDEV("div", { className: "w-2 h-2 rounded-full bg-gray-400 animate-bounce", style: { animationDelay: `${i * 0.15}s` } }, i, false, {
              fileName: "/app/src/pages/AIAssistant.jsx?raw=",
              lineNumber: 333,
              columnNumber: 19
            }, this)
          ) }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 331,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/AIAssistant.jsx?raw=",
            lineNumber: 330,
            columnNumber: 19
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 326,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { ref: messagesEndRef }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 339,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/AIAssistant.jsx?raw=",
        lineNumber: 323,
        columnNumber: 11
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/AIAssistant.jsx?raw=",
        lineNumber: 271,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "border-t border-gray-200 dark:border-gray-700 p-4 bg-white dark:bg-gray-900", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-3xl mx-auto", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "relative flex items-end gap-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 rounded-2xl shadow-sm px-4 py-3", children: [
          /* @__PURE__ */ jsxDEV(
            Textarea,
            {
              ref: textareaRef,
              value: input,
              onChange: (e) => setInput(e.target.value),
              onKeyDown: handleKeyDown,
              placeholder: !user?.is_premium ? "Premium required" : aiBlocked ? "AI temporarily unavailable" : userCreditExhausted ? "AI credit limit reached" : "Message ChatHub AI... (Shift+Enter for new line)",
              disabled: !canUseAI || isLoading,
              className: "flex-1 resize-none border-0 shadow-none focus-visible:ring-0 bg-transparent p-0 min-h-[24px] max-h-[200px] text-sm dark:text-white",
              rows: 1
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/AIAssistant.jsx?raw=",
              lineNumber: 348,
              columnNumber: 15
            },
            this
          ),
          /* @__PURE__ */ jsxDEV(
            Button,
            {
              onClick: handleSend,
              disabled: !canUseAI || !input.trim() || isLoading,
              size: "icon",
              className: "rounded-xl h-8 w-8 flex-shrink-0 bg-purple-600 hover:bg-purple-700 disabled:opacity-30",
              children: isLoading ? /* @__PURE__ */ jsxDEV(Loader2, { className: "w-4 h-4 animate-spin" }, void 0, false, {
                fileName: "/app/src/pages/AIAssistant.jsx?raw=",
                lineNumber: 369,
                columnNumber: 30
              }, this) : /* @__PURE__ */ jsxDEV(Send, { className: "w-4 h-4" }, void 0, false, {
                fileName: "/app/src/pages/AIAssistant.jsx?raw=",
                lineNumber: 369,
                columnNumber: 77
              }, this)
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/AIAssistant.jsx?raw=",
              lineNumber: 363,
              columnNumber: 15
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 347,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-center text-xs text-gray-400 dark:text-gray-500 mt-2", children: "ChatHub AI has internet access. Responses may not always be accurate." }, void 0, false, {
          fileName: "/app/src/pages/AIAssistant.jsx?raw=",
          lineNumber: 372,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/AIAssistant.jsx?raw=",
        lineNumber: 346,
        columnNumber: 11
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/AIAssistant.jsx?raw=",
        lineNumber: 345,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/AIAssistant.jsx?raw=",
      lineNumber: 240,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/AIAssistant.jsx?raw=",
    lineNumber: 201,
    columnNumber: 5
  }, this);
}