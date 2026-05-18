function ChessGames() {
  _s();
  const [user, setUser] = useState(null);
  const [challengeDialog, setChallengeDialog] = useState(false);
  const [selectedOpponent, setSelectedOpponent] = useState("");
  const [activeGame, setActiveGame] = useState(null);
  const [board, setBoard] = useState(initBoard());
  const [selected, setSelected] = useState(null);
  const [legalMoves, setLegalMoves] = useState([]);
  const [lastMove, setLastMove] = useState(null);
  const queryClient = useQueryClient();
  useEffect(() => {
    base44.auth.me().then(setUser);
  }, []);
  const { data: users = [] } = useQuery({
    queryKey: ["usersForChess"],
    queryFn: () => base44.entities.User.list(),
    enabled: !!user
  });
  const { data: games = [] } = useQuery({
    queryKey: ["chessGames"],
    queryFn: () => base44.entities.ChessGame.list("-created_date", 50),
    enabled: !!user,
    refetchInterval: 3e3
  });
  const myGames = games.filter((g) => g.white_id === user?.id || g.black_id === user?.id);
  const pendingChallenges = myGames.filter((g) => g.status === "pending" && g.black_id === user?.id);
  useEffect(() => {
    if (activeGame?.fen) {
      setBoard(fenToBoard(activeGame.fen));
    } else if (activeGame) {
      setBoard(initBoard());
    }
  }, [activeGame?.id, activeGame?.fen]);
  const challengeMutation = useMutation({
    mutationFn: async () => {
      const opponent = users.find((u) => u.id === selectedOpponent);
      return base44.entities.ChessGame.create({
        white_id: user.id,
        white_name: user.username || user.full_name,
        black_id: opponent.id,
        black_name: opponent.username || opponent.full_name,
        status: "pending",
        fen: boardToFen(initBoard()),
        turn: "white"
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["chessGames"]);
      setChallengeDialog(false);
      setSelectedOpponent("");
    }
  });
  const respondMutation = useMutation({
    mutationFn: ({ gameId, accept }) => base44.entities.ChessGame.update(gameId, { status: accept ? "active" : "declined" }),
    onSuccess: () => queryClient.invalidateQueries(["chessGames"])
  });
  const moveMutation = useMutation({
    mutationFn: async ({ gameId, newBoard, newTurn, from, to }) => {
      const fen = boardToFen(newBoard);
      const moveLog = `${from[0]},${from[1]}->${to[0]},${to[1]}@${Date.now()}`;
      const pgn = (activeGame.pgn ? activeGame.pgn + " " : "") + moveLog;
      return base44.entities.ChessGame.update(gameId, { fen, turn: newTurn, pgn });
    },
    onSuccess: () => queryClient.invalidateQueries(["chessGames"])
  });
  const resignMutation = useMutation({
    mutationFn: (gameId) => {
      const isWhite = activeGame.white_id === user.id;
      return base44.entities.ChessGame.update(gameId, {
        status: "completed",
        result: isWhite ? "0-1" : "1-0",
        winner_id: isWhite ? activeGame.black_id : activeGame.white_id
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["chessGames"]);
      setActiveGame(null);
    }
  });
  const handleSquareClick = (r, c) => {
    if (!activeGame || activeGame.status !== "active") return;
    const myColor2 = activeGame.white_id === user?.id ? "white" : "black";
    if (activeGame.turn !== myColor2) return;
    if (selected) {
      const isLegal = legalMoves.some(([lr, lc]) => lr === r && lc === c);
      if (isLegal) {
        const newBoard = applyMove(board, selected, [r, c]);
        const newTurn = myColor2 === "white" ? "black" : "white";
        setBoard(newBoard);
        setLastMove({ from: selected, to: [r, c] });
        setSelected(null);
        setLegalMoves([]);
        moveMutation.mutate({ gameId: activeGame.id, newBoard, newTurn, from: selected, to: [r, c] });
        return;
      }
      setSelected(null);
      setLegalMoves([]);
    }
    const piece = board[r][c];
    if (!piece) return;
    const isWhitePiece_ = isWhitePiece(piece);
    const myIsWhite = myColor2 === "white";
    if (isWhitePiece_ !== myIsWhite) return;
    setSelected([r, c]);
    setLegalMoves(getLegalMoves(board, r, c, myColor2));
  };
  const myColor = activeGame ? activeGame.white_id === user?.id ? "white" : "black" : "white";
  const boardWithHighlights = board.map(
    (row, r) => row.map((sq, c) => {
      if (legalMoves.some(([lr, lc]) => lr === r && lc === c)) return sq || "__dot__";
      return sq;
    })
  );
  const PIECES_WITH_DOT = { ...PIECES, "__dot__": "·" };
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "max-w-7xl mx-auto", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "mb-6 flex items-center justify-between", children: [
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-white flex items-center gap-3", children: [
            /* @__PURE__ */ jsxDEV(Swords, { className: "w-8 h-8 text-amber-400" }, void 0, false, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 296,
              columnNumber: 15
            }, this),
            "Chess Games"
          ] }, void 0, true, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 295,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-gray-400 mt-1", children: "Challenge members to a live chess match" }, void 0, false, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 299,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/ChessGames.jsx?raw=",
          lineNumber: 294,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(Button, { onClick: () => setChallengeDialog(true), className: "bg-amber-500 hover:bg-amber-600 text-black font-bold", children: [
          /* @__PURE__ */ jsxDEV(Swords, { className: "w-4 h-4 mr-2" }, void 0, false, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 302,
            columnNumber: 13
          }, this),
          "Challenge Someone"
        ] }, void 0, true, {
          fileName: "/app/src/pages/ChessGames.jsx?raw=",
          lineNumber: 301,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/ChessGames.jsx?raw=",
        lineNumber: 293,
        columnNumber: 9
      }, this),
      pendingChallenges.length > 0 && /* @__PURE__ */ jsxDEV("div", { className: "mb-6 space-y-2", children: pendingChallenges.map(
        (g) => /* @__PURE__ */ jsxDEV(Card, { className: "bg-amber-900/50 border-amber-600", children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-4 flex items-center justify-between", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3 text-white", children: [
            /* @__PURE__ */ jsxDEV(AlertTriangle, { className: "w-5 h-5 text-amber-400" }, void 0, false, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 314,
              columnNumber: 21
            }, this),
            /* @__PURE__ */ jsxDEV("span", { children: [
              /* @__PURE__ */ jsxDEV("strong", { children: g.white_name }, void 0, false, {
                fileName: "/app/src/pages/ChessGames.jsx?raw=",
                lineNumber: 315,
                columnNumber: 27
              }, this),
              " challenged you to a game!"
            ] }, void 0, true, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 315,
              columnNumber: 21
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 313,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2", children: [
            /* @__PURE__ */ jsxDEV(Button, { size: "sm", className: "bg-green-600 hover:bg-green-700", onClick: () => respondMutation.mutate({ gameId: g.id, accept: true }), children: [
              /* @__PURE__ */ jsxDEV(CheckCircle, { className: "w-4 h-4 mr-1" }, void 0, false, {
                fileName: "/app/src/pages/ChessGames.jsx?raw=",
                lineNumber: 319,
                columnNumber: 23
              }, this),
              " Accept"
            ] }, void 0, true, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 318,
              columnNumber: 21
            }, this),
            /* @__PURE__ */ jsxDEV(Button, { size: "sm", variant: "outline", className: "border-red-500 text-red-400", onClick: () => respondMutation.mutate({ gameId: g.id, accept: false }), children: [
              /* @__PURE__ */ jsxDEV(XCircle, { className: "w-4 h-4 mr-1" }, void 0, false, {
                fileName: "/app/src/pages/ChessGames.jsx?raw=",
                lineNumber: 322,
                columnNumber: 23
              }, this),
              " Decline"
            ] }, void 0, true, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 321,
              columnNumber: 21
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 317,
            columnNumber: 19
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/ChessGames.jsx?raw=",
          lineNumber: 312,
          columnNumber: 17
        }, this) }, g.id, false, {
          fileName: "/app/src/pages/ChessGames.jsx?raw=",
          lineNumber: 311,
          columnNumber: 11
        }, this)
      ) }, void 0, false, {
        fileName: "/app/src/pages/ChessGames.jsx?raw=",
        lineNumber: 309,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "grid lg:grid-cols-3 gap-6", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "lg:col-span-2", children: activeGame ? /* @__PURE__ */ jsxDEV(Card, { className: "bg-slate-800/80 border-slate-700", children: [
          /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-slate-700", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
            /* @__PURE__ */ jsxDEV(CardTitle, { className: "text-white", children: [
              activeGame.white_name,
              " (White) vs ",
              activeGame.black_name,
              " (Black)"
            ] }, void 0, true, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 338,
              columnNumber: 21
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
              /* @__PURE__ */ jsxDEV(Badge, { className: activeGame.turn === "white" ? "bg-white text-black" : "bg-gray-800 text-white border border-gray-600", children: [
                activeGame.turn === "white" ? "⬜" : "⬛",
                " ",
                activeGame.turn,
                "'s turn"
              ] }, void 0, true, {
                fileName: "/app/src/pages/ChessGames.jsx?raw=",
                lineNumber: 342,
                columnNumber: 23
              }, this),
              activeGame.status === "active" && /* @__PURE__ */ jsxDEV(Button, { size: "sm", variant: "outline", className: "border-red-500 text-red-400 hover:bg-red-900/20", onClick: () => resignMutation.mutate(activeGame.id), children: "Resign" }, void 0, false, {
                fileName: "/app/src/pages/ChessGames.jsx?raw=",
                lineNumber: 346,
                columnNumber: 21
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 341,
              columnNumber: 21
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 337,
            columnNumber: 19
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 336,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(CardContent, { className: "p-6 flex flex-col items-center gap-4", children: [
            activeGame.status === "completed" && /* @__PURE__ */ jsxDEV("div", { className: "bg-amber-500 text-black font-bold px-6 py-2 rounded-full text-lg", children: [
              "Game Over — ",
              activeGame.result,
              " ",
              activeGame.winner_id === user?.id ? "🏆 You Won!" : "You Lost"
            ] }, void 0, true, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 355,
              columnNumber: 17
            }, this),
            activeGame.status === "pending" && /* @__PURE__ */ jsxDEV("div", { className: "text-amber-400 font-semibold", children: "Waiting for opponent to accept..." }, void 0, false, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 360,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "relative", children: /* @__PURE__ */ jsxDEV(
              ChessBoard,
              {
                board: boardWithHighlights,
                selected,
                onSquareClick: handleSquareClick,
                playerColor: myColor,
                lastMove
              },
              void 0,
              false,
              {
                fileName: "/app/src/pages/ChessGames.jsx?raw=",
                lineNumber: 364,
                columnNumber: 21
              },
              this
            ) }, void 0, false, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 363,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV("p", { className: "text-gray-400 text-sm", children: [
              "You are playing as ",
              /* @__PURE__ */ jsxDEV("strong", { className: "text-white", children: myColor }, void 0, false, {
                fileName: "/app/src/pages/ChessGames.jsx?raw=",
                lineNumber: 373,
                columnNumber: 40
              }, this),
              activeGame.turn === myColor && activeGame.status === "active" && /* @__PURE__ */ jsxDEV("span", { className: "text-green-400 ml-2", children: "— Your turn!" }, void 0, false, {
                fileName: "/app/src/pages/ChessGames.jsx?raw=",
                lineNumber: 374,
                columnNumber: 87
              }, this),
              activeGame.turn !== myColor && activeGame.status === "active" && /* @__PURE__ */ jsxDEV("span", { className: "text-gray-400 ml-2", children: "— Waiting for opponent..." }, void 0, false, {
                fileName: "/app/src/pages/ChessGames.jsx?raw=",
                lineNumber: 375,
                columnNumber: 87
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 372,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "text-xs text-gray-500 flex items-center gap-1", children: [
              /* @__PURE__ */ jsxDEV(AlertTriangle, { className: "w-3 h-3" }, void 0, false, {
                fileName: "/app/src/pages/ChessGames.jsx?raw=",
                lineNumber: 378,
                columnNumber: 21
              }, this),
              "Anti-cheat monitoring active — all moves are logged with timestamps"
            ] }, void 0, true, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 377,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 353,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/ChessGames.jsx?raw=",
          lineNumber: 335,
          columnNumber: 13
        }, this) : /* @__PURE__ */ jsxDEV(Card, { className: "bg-slate-800/50 border-slate-700 h-96 flex items-center justify-center", children: /* @__PURE__ */ jsxDEV("div", { className: "text-center text-gray-400", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "text-7xl mb-4", children: "♟️" }, void 0, false, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 386,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-xl font-semibold text-white", children: "Select a game to play" }, void 0, false, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 387,
            columnNumber: 19
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-sm mt-1", children: "or challenge someone new" }, void 0, false, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 388,
            columnNumber: 19
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/ChessGames.jsx?raw=",
          lineNumber: 385,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/ChessGames.jsx?raw=",
          lineNumber: 384,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/ChessGames.jsx?raw=",
          lineNumber: 333,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: /* @__PURE__ */ jsxDEV(Card, { className: "bg-slate-800/80 border-slate-700", children: [
          /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-slate-700", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "text-white text-base flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(Users, { className: "w-4 h-4" }, void 0, false, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 399,
              columnNumber: 19
            }, this),
            " My Games"
          ] }, void 0, true, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 398,
            columnNumber: 17
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 397,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(CardContent, { className: "p-3 space-y-2 max-h-[600px] overflow-y-auto", children: [
            myGames.length === 0 && /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500 text-sm text-center py-8", children: "No games yet. Challenge someone!" }, void 0, false, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 404,
              columnNumber: 17
            }, this),
            myGames.map((g) => {
              const opponent = g.white_id === user?.id ? g.black_name : g.white_name;
              const statusColor = { pending: "bg-yellow-800 text-yellow-300", active: "bg-green-800 text-green-300", completed: "bg-gray-700 text-gray-300", declined: "bg-red-900 text-red-300" };
              const isActive = activeGame?.id === g.id;
              return /* @__PURE__ */ jsxDEV(
                "button",
                {
                  onClick: () => setActiveGame(g),
                  className: `w-full text-left p-3 rounded-lg transition-all border ${isActive ? "border-amber-500 bg-amber-900/20" : "border-slate-600 hover:border-slate-500 bg-slate-700/50"}`,
                  children: [
                    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between mb-1", children: [
                      /* @__PURE__ */ jsxDEV("span", { className: "text-white font-medium text-sm truncate", children: opponent }, void 0, false, {
                        fileName: "/app/src/pages/ChessGames.jsx?raw=",
                        lineNumber: 417,
                        columnNumber: 25
                      }, this),
                      /* @__PURE__ */ jsxDEV(Badge, { className: `text-xs ${statusColor[g.status]}`, children: g.status }, void 0, false, {
                        fileName: "/app/src/pages/ChessGames.jsx?raw=",
                        lineNumber: 418,
                        columnNumber: 25
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/ChessGames.jsx?raw=",
                      lineNumber: 416,
                      columnNumber: 23
                    }, this),
                    /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-400", children: [
                      g.white_id === user?.id ? "⬜ White" : "⬛ Black",
                      g.status === "completed" && g.result && /* @__PURE__ */ jsxDEV("span", { className: "ml-2", children: g.result }, void 0, false, {
                        fileName: "/app/src/pages/ChessGames.jsx?raw=",
                        lineNumber: 422,
                        columnNumber: 66
                      }, this)
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/ChessGames.jsx?raw=",
                      lineNumber: 420,
                      columnNumber: 23
                    }, this)
                  ]
                },
                g.id,
                true,
                {
                  fileName: "/app/src/pages/ChessGames.jsx?raw=",
                  lineNumber: 411,
                  columnNumber: 21
                },
                this
              );
            })
          ] }, void 0, true, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 402,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/ChessGames.jsx?raw=",
          lineNumber: 396,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/ChessGames.jsx?raw=",
          lineNumber: 395,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/ChessGames.jsx?raw=",
        lineNumber: 331,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/ChessGames.jsx?raw=",
      lineNumber: 292,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(Dialog, { open: challengeDialog, onOpenChange: setChallengeDialog, children: /* @__PURE__ */ jsxDEV(DialogContent, { children: [
      /* @__PURE__ */ jsxDEV(DialogHeader, { children: /* @__PURE__ */ jsxDEV(DialogTitle, { children: "Challenge a Player" }, void 0, false, {
        fileName: "/app/src/pages/ChessGames.jsx?raw=",
        lineNumber: 437,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/ChessGames.jsx?raw=",
        lineNumber: 436,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "space-y-4 py-2", children: [
        /* @__PURE__ */ jsxDEV(Select, { value: selectedOpponent, onValueChange: setSelectedOpponent, children: [
          /* @__PURE__ */ jsxDEV(SelectTrigger, { children: /* @__PURE__ */ jsxDEV(SelectValue, { placeholder: "Select opponent..." }, void 0, false, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 442,
            columnNumber: 17
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 441,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(SelectContent, { children: users.filter((u) => u.id !== user?.id).map(
            (u) => /* @__PURE__ */ jsxDEV(SelectItem, { value: u.id, children: u.username || u.full_name }, u.id, false, {
              fileName: "/app/src/pages/ChessGames.jsx?raw=",
              lineNumber: 446,
              columnNumber: 17
            }, this)
          ) }, void 0, false, {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 444,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/ChessGames.jsx?raw=",
          lineNumber: 440,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(
          Button,
          {
            className: "w-full bg-amber-500 hover:bg-amber-600 text-black font-bold",
            disabled: !selectedOpponent || challengeMutation.isPending,
            onClick: () => challengeMutation.mutate(),
            children: [
              challengeMutation.isPending ? /* @__PURE__ */ jsxDEV(Loader2, { className: "w-4 h-4 animate-spin mr-2" }, void 0, false, {
                fileName: "/app/src/pages/ChessGames.jsx?raw=",
                lineNumber: 455,
                columnNumber: 46
              }, this) : /* @__PURE__ */ jsxDEV(Swords, { className: "w-4 h-4 mr-2" }, void 0, false, {
                fileName: "/app/src/pages/ChessGames.jsx?raw=",
                lineNumber: 455,
                columnNumber: 98
              }, this),
              "Send Challenge"
            ]
          },
          void 0,
          true,
          {
            fileName: "/app/src/pages/ChessGames.jsx?raw=",
            lineNumber: 450,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, true, {
        fileName: "/app/src/pages/ChessGames.jsx?raw=",
        lineNumber: 439,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/ChessGames.jsx?raw=",
      lineNumber: 435,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/ChessGames.jsx?raw=",
      lineNumber: 434,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/ChessGames.jsx?raw=",
    lineNumber: 291,
    columnNumber: 5
  }, this);
}