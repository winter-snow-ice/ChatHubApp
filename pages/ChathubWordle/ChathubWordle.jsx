function ChathubWordle() {
  _s();
  const [user, setUser] = useState(null);
  const [currentGuess, setCurrentGuess] = useState("");
  const [message, setMessage] = useState("");
  const [newWordDialog, setNewWordDialog] = useState(false);
  const [newWord, setNewWord] = useState("");
  const queryClient = useQueryClient();
  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {
    });
  }, []);
  const { data: todayWordle } = useQuery({
    queryKey: ["wordle", TODAY],
    queryFn: async () => {
      const results = await base44.entities.WordleGame.filter({ date: TODAY, is_active: true });
      return results?.[0] || null;
    },
    refetchInterval: 1e4
  });
  const { data: myAttempt } = useQuery({
    queryKey: ["wordleAttempt", todayWordle?.id, user?.id],
    queryFn: async () => {
      if (!todayWordle || !user) return null;
      const results = await base44.entities.WordleAttempt.filter({ wordle_id: todayWordle.id, user_id: user.id });
      return results?.[0] || null;
    },
    enabled: !!todayWordle && !!user
  });
  const { data: allAttempts = [] } = useQuery({
    queryKey: ["allWordleAttempts", todayWordle?.id],
    queryFn: () => base44.entities.WordleAttempt.filter({ wordle_id: todayWordle.id }),
    enabled: !!todayWordle,
    refetchInterval: 5e3
  });
  const [wordError, setWordError] = useState("");
  const [validatingWord, setValidatingWord] = useState(false);
  const setNewWordMutation = useMutation({
    mutationFn: async (word) => {
      setValidatingWord(true);
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word.toLowerCase()}`);
      setValidatingWord(false);
      if (!res.ok) throw new Error("Not a real word");
      const old = await base44.entities.WordleGame.filter({ is_active: true });
      for (const o of old) await base44.entities.WordleGame.update(o.id, { is_active: false });
      return base44.entities.WordleGame.create({ word: word.toUpperCase(), date: TODAY, set_by_name: user.username || user.full_name, set_by_id: user.id, is_active: true });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wordle"] });
      setNewWordDialog(false);
      setNewWord("");
      setWordError("");
    },
    onError: (err) => {
      setWordError(err.message === "Not a real word" ? "❌ That is not a valid English word!" : "Error setting word");
      setValidatingWord(false);
    }
  });
  const guessMutation = useMutation({
    mutationFn: async (guess) => {
      const guesses2 = [...myAttempt?.guesses || [], guess];
      const won2 = guess === todayWordle.word;
      const completed = won2 || guesses2.length >= MAX_GUESSES;
      if (myAttempt) {
        return base44.entities.WordleAttempt.update(myAttempt.id, { guesses: guesses2, completed, won: won2, attempts_count: guesses2.length });
      } else {
        return base44.entities.WordleAttempt.create({ wordle_id: todayWordle.id, user_id: user.id, user_name: user.username || user.full_name, guesses: guesses2, completed, won: won2, attempts_count: guesses2.length });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["wordleAttempt", todayWordle?.id, user?.id]);
      queryClient.invalidateQueries(["allWordleAttempts", todayWordle?.id]);
      setCurrentGuess("");
    }
  });
  const guesses = myAttempt?.guesses || [];
  const gameOver = myAttempt?.completed;
  const won = myAttempt?.won;
  const handleKey = async (key) => {
    if (gameOver) return;
    if (key === "⌫" || key === "Backspace") {
      setCurrentGuess((g) => g.slice(0, -1));
      return;
    }
    if (key === "ENTER" || key === "Enter") {
      if (currentGuess.length !== WORD_LENGTH) {
        setMessage("Word must be 5 letters");
        setTimeout(() => setMessage(""), 2e3);
        return;
      }
      if (!todayWordle) return;
      setMessage("Checking word...");
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${currentGuess.toLowerCase()}`);
      if (!res.ok) {
        setMessage("Not a valid word!");
        setTimeout(() => setMessage(""), 2e3);
        return;
      }
      setMessage("");
      guessMutation.mutate(currentGuess.toUpperCase());
      return;
    }
    if (/^[A-Za-z]$/.test(key) && currentGuess.length < WORD_LENGTH) {
      setCurrentGuess((g) => g + key.toUpperCase());
    }
  };
  useEffect(() => {
    const handler = (e) => {
      if (!newWordDialog) handleKey(e.key);
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [currentGuess, gameOver, todayWordle, myAttempt, newWordDialog]);
  const isAdmin = user?.role === "admin";
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gradient-to-br from-slate-900 via-green-950 to-slate-900", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "max-w-5xl mx-auto", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between mb-6", children: [
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-white flex items-center gap-3", children: [
            /* @__PURE__ */ jsxDEV("span", { className: "text-3xl", children: "🟩" }, void 0, false, {
              fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
              lineNumber: 246,
              columnNumber: 15
            }, this),
            " ChatHub Wordle"
          ] }, void 0, true, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 245,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-gray-400 mt-1", children: "Guess today's 5-letter word" }, void 0, false, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 248,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
          lineNumber: 244,
          columnNumber: 11
        }, this),
        isAdmin && /* @__PURE__ */ jsxDEV(Button, { onClick: () => setNewWordDialog(true), className: "bg-green-600 hover:bg-green-700", children: [
          /* @__PURE__ */ jsxDEV(RefreshCw, { className: "w-4 h-4 mr-2" }, void 0, false, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 252,
            columnNumber: 15
          }, this),
          "Set New Word"
        ] }, void 0, true, {
          fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
          lineNumber: 251,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
        lineNumber: 243,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "grid lg:grid-cols-3 gap-6", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "lg:col-span-2 flex flex-col items-center gap-6", children: !todayWordle ? /* @__PURE__ */ jsxDEV(Card, { className: "bg-slate-800/60 border-slate-700 w-full", children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-12 text-center", children: [
          /* @__PURE__ */ jsxDEV(Lock, { className: "w-12 h-12 text-gray-500 mx-auto mb-4" }, void 0, false, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 264,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-white text-xl font-bold mb-2", children: "No Wordle Today" }, void 0, false, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 265,
            columnNumber: 19
          }, this),
          isAdmin ? /* @__PURE__ */ jsxDEV("p", { className: "text-gray-400", children: `Click "Set New Word" to create today's wordle.` }, void 0, false, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 267,
            columnNumber: 17
          }, this) : /* @__PURE__ */ jsxDEV("p", { className: "text-gray-400", children: "The admin hasn't set today's word yet. Check back soon!" }, void 0, false, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 269,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
          lineNumber: 263,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
          lineNumber: 262,
          columnNumber: 13
        }, this) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
          message && /* @__PURE__ */ jsxDEV("div", { className: "bg-gray-900 text-white px-6 py-2 rounded-full font-bold text-sm", children: message }, void 0, false, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 276,
            columnNumber: 15
          }, this),
          gameOver && /* @__PURE__ */ jsxDEV("div", { className: `${won ? "bg-green-600" : "bg-red-700"} text-white px-8 py-3 rounded-full font-bold text-lg flex items-center gap-2`, children: won ? /* @__PURE__ */ jsxDEV(Fragment, { children: [
            /* @__PURE__ */ jsxDEV(Trophy, { className: "w-5 h-5" }, void 0, false, {
              fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
              lineNumber: 280,
              columnNumber: 30
            }, this),
            " Brilliant! You got it in ",
            guesses.length,
            "!"
          ] }, void 0, true, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 280,
            columnNumber: 28
          }, this) : /* @__PURE__ */ jsxDEV(Fragment, { children: [
            "The word was ",
            /* @__PURE__ */ jsxDEV("strong", { children: todayWordle.word }, void 0, false, {
              fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
              lineNumber: 280,
              columnNumber: 124
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 280,
            columnNumber: 109
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 279,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(Board, { guesses, currentGuess: gameOver ? "" : currentGuess, answer: todayWordle.word }, void 0, false, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 283,
            columnNumber: 17
          }, this),
          !gameOver && /* @__PURE__ */ jsxDEV(Keyboard, { onKey: handleKey, guesses, answer: todayWordle.word }, void 0, false, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 285,
            columnNumber: 15
          }, this),
          gameOver && /* @__PURE__ */ jsxDEV("div", { className: "text-center", children: /* @__PURE__ */ jsxDEV("p", { className: "text-gray-400 text-sm mt-2", children: "Come back tomorrow for the next wordle!" }, void 0, false, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 289,
            columnNumber: 21
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 288,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
          lineNumber: 274,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
          lineNumber: 260,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: /* @__PURE__ */ jsxDEV(Card, { className: "bg-slate-800/80 border-slate-700", children: [
          /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-slate-700", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "text-white text-base flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(Trophy, { className: "w-4 h-4 text-yellow-400" }, void 0, false, {
              fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
              lineNumber: 301,
              columnNumber: 19
            }, this),
            " Today's Results"
          ] }, void 0, true, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 300,
            columnNumber: 17
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 299,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(CardContent, { className: "p-3 space-y-2 max-h-96 overflow-y-auto", children: [
            allAttempts.length === 0 && /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500 text-sm text-center py-6", children: "No attempts yet today" }, void 0, false, {
              fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
              lineNumber: 306,
              columnNumber: 17
            }, this),
            allAttempts.filter((a) => a.completed).sort((a, b) => a.attempts_count - b.attempts_count).map(
              (a, i) => /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3 p-2 rounded-lg bg-slate-700/50", children: [
                /* @__PURE__ */ jsxDEV("span", { className: "text-gray-400 text-sm w-6 text-center", children: i + 1 }, void 0, false, {
                  fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
                  lineNumber: 313,
                  columnNumber: 23
                }, this),
                /* @__PURE__ */ jsxDEV("div", { className: "flex-1", children: [
                  /* @__PURE__ */ jsxDEV("p", { className: "text-white text-sm font-medium", children: a.user_name }, void 0, false, {
                    fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
                    lineNumber: 315,
                    columnNumber: 25
                  }, this),
                  /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-400", children: a.won ? `✅ ${a.attempts_count}/6` : "❌ Failed" }, void 0, false, {
                    fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
                    lineNumber: 316,
                    columnNumber: 25
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
                  lineNumber: 314,
                  columnNumber: 23
                }, this),
                a.won && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-green-800 text-green-300 text-xs", children: [
                  a.attempts_count,
                  "/6"
                ] }, void 0, true, {
                  fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
                  lineNumber: 320,
                  columnNumber: 33
                }, this)
              ] }, a.id, true, {
                fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
                lineNumber: 312,
                columnNumber: 17
              }, this)
            ),
            allAttempts.filter((a) => !a.completed).length > 0 && /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500 text-xs text-center pt-2 border-t border-slate-700", children: [
              allAttempts.filter((a) => !a.completed).length,
              " still playing..."
            ] }, void 0, true, {
              fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
              lineNumber: 324,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 304,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
          lineNumber: 298,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
          lineNumber: 297,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
        lineNumber: 258,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
      lineNumber: 242,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(Dialog, { open: newWordDialog, onOpenChange: setNewWordDialog, children: /* @__PURE__ */ jsxDEV(DialogContent, { children: [
      /* @__PURE__ */ jsxDEV(DialogHeader, { children: /* @__PURE__ */ jsxDEV(DialogTitle, { children: "Set Today's Wordle Word" }, void 0, false, {
        fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
        lineNumber: 338,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
        lineNumber: 337,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "space-y-3 py-2", children: [
        /* @__PURE__ */ jsxDEV(
          Input,
          {
            value: newWord,
            onChange: (e) => setNewWord(e.target.value.replace(/[^a-zA-Z]/g, "").slice(0, 5)),
            placeholder: "Enter 5-letter word...",
            className: "text-xl text-center uppercase tracking-widest font-bold",
            maxLength: 5
          },
          void 0,
          false,
          {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 341,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500 text-center", children: [
          newWord.length,
          "/5 letters — must be a real English word"
        ] }, void 0, true, {
          fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
          lineNumber: 348,
          columnNumber: 13
        }, this),
        wordError && /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-red-500 text-center font-medium", children: wordError }, void 0, false, {
          fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
          lineNumber: 349,
          columnNumber: 27
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
        lineNumber: 340,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(DialogFooter, { children: [
        /* @__PURE__ */ jsxDEV(Button, { variant: "outline", onClick: () => {
          setNewWordDialog(false);
          setWordError("");
        }, children: "Cancel" }, void 0, false, {
          fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
          lineNumber: 352,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(
          Button,
          {
            className: "bg-green-600 hover:bg-green-700",
            disabled: newWord.length !== 5 || setNewWordMutation.isPending || validatingWord,
            onClick: () => {
              setWordError("");
              setNewWordMutation.mutate(newWord);
            },
            children: [
              setNewWordMutation.isPending || validatingWord ? /* @__PURE__ */ jsxDEV(Loader2, { className: "w-4 h-4 animate-spin mr-2" }, void 0, false, {
                fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
                lineNumber: 358,
                columnNumber: 65
              }, this) : /* @__PURE__ */ jsxDEV(CheckCircle, { className: "w-4 h-4 mr-2" }, void 0, false, {
                fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
                lineNumber: 358,
                columnNumber: 117
              }, this),
              validatingWord ? "Validating..." : "Set Word"
            ]
          },
          void 0,
          true,
          {
            fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
            lineNumber: 353,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, true, {
        fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
        lineNumber: 351,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
      lineNumber: 336,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
      lineNumber: 335,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/ChathubWordle.jsx?raw=",
    lineNumber: 241,
    columnNumber: 5
  }, this);
}