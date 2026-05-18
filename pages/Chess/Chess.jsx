function Chess() {
  _s();
  const [activeTab, setActiveTab] = useState("tv");
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-5xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "mb-6 flex items-center justify-between flex-wrap gap-3", children: [
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-white flex items-center gap-3", children: [
          /* @__PURE__ */ jsxDEV(Trophy, { className: "w-8 h-8 text-amber-400" }, void 0, false, {
            fileName: "/app/src/pages/Chess.jsx?raw=",
            lineNumber: 85,
            columnNumber: 15
          }, this),
          "Chess Hub"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Chess.jsx?raw=",
          lineNumber: 84,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-gray-400 mt-1", children: "Watch live games, train puzzles, or play on Lichess" }, void 0, false, {
          fileName: "/app/src/pages/Chess.jsx?raw=",
          lineNumber: 88,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Chess.jsx?raw=",
        lineNumber: 83,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2 flex-wrap", children: [
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            onClick: () => setActiveTab("tv"),
            className: `flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${activeTab === "tv" ? "bg-amber-500 text-black" : "bg-slate-700 text-white hover:bg-slate-600"}`,
            children: [
              /* @__PURE__ */ jsxDEV(Tv, { className: "w-4 h-4" }, void 0, false, {
                fileName: "/app/src/pages/Chess.jsx?raw=",
                lineNumber: 95,
                columnNumber: 15
              }, this),
              " Live TV"
            ]
          },
          void 0,
          true,
          {
            fileName: "/app/src/pages/Chess.jsx?raw=",
            lineNumber: 91,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            onClick: () => setActiveTab("puzzles"),
            className: `flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${activeTab === "puzzles" ? "bg-amber-500 text-black" : "bg-slate-700 text-white hover:bg-slate-600"}`,
            children: [
              /* @__PURE__ */ jsxDEV(Puzzle, { className: "w-4 h-4" }, void 0, false, {
                fileName: "/app/src/pages/Chess.jsx?raw=",
                lineNumber: 101,
                columnNumber: 15
              }, this),
              " Puzzles"
            ]
          },
          void 0,
          true,
          {
            fileName: "/app/src/pages/Chess.jsx?raw=",
            lineNumber: 97,
            columnNumber: 13
          },
          this
        ),
        /* @__PURE__ */ jsxDEV(
          "button",
          {
            onClick: () => setActiveTab("play"),
            className: `flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all ${activeTab === "play" ? "bg-amber-500 text-black" : "bg-slate-700 text-white hover:bg-slate-600"}`,
            children: [
              /* @__PURE__ */ jsxDEV(Zap, { className: "w-4 h-4" }, void 0, false, {
                fileName: "/app/src/pages/Chess.jsx?raw=",
                lineNumber: 107,
                columnNumber: 15
              }, this),
              " Play"
            ]
          },
          void 0,
          true,
          {
            fileName: "/app/src/pages/Chess.jsx?raw=",
            lineNumber: 103,
            columnNumber: 13
          },
          this
        )
      ] }, void 0, true, {
        fileName: "/app/src/pages/Chess.jsx?raw=",
        lineNumber: 90,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Chess.jsx?raw=",
      lineNumber: 82,
      columnNumber: 9
    }, this),
    activeTab === "tv" && /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex justify-center", children: /* @__PURE__ */ jsxDEV("div", { className: "rounded-xl overflow-hidden border-2 border-slate-700 shadow-2xl", children: /* @__PURE__ */ jsxDEV(
        "iframe",
        {
          src: "https://lichess.org/tv/frame?theme=brown&bg=dark",
          style: { width: 400, aspectRatio: "10/11" },
          allowTransparency: true,
          frameBorder: "0",
          title: "Lichess TV"
        },
        void 0,
        false,
        {
          fileName: "/app/src/pages/Chess.jsx?raw=",
          lineNumber: 116,
          columnNumber: 17
        },
        this
      ) }, void 0, false, {
        fileName: "/app/src/pages/Chess.jsx?raw=",
        lineNumber: 115,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Chess.jsx?raw=",
        lineNumber: 114,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("p", { className: "text-center text-gray-500 text-xs mt-3", children: [
        "Live games powered by ",
        /* @__PURE__ */ jsxDEV("a", { href: "https://lichess.org/tv", target: "_blank", rel: "noopener noreferrer", className: "text-amber-400 hover:underline", children: "Lichess TV" }, void 0, false, {
          fileName: "/app/src/pages/Chess.jsx?raw=",
          lineNumber: 126,
          columnNumber: 37
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Chess.jsx?raw=",
        lineNumber: 125,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Chess.jsx?raw=",
      lineNumber: 113,
      columnNumber: 9
    }, this),
    activeTab === "puzzles" && /* @__PURE__ */ jsxDEV(Fragment, { children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex justify-center", children: /* @__PURE__ */ jsxDEV("div", { className: "rounded-xl overflow-hidden border-2 border-slate-700 shadow-2xl", children: /* @__PURE__ */ jsxDEV(
        "iframe",
        {
          src: "https://lichess.org/training/frame?theme=brown&bg=dark",
          style: { width: 400, aspectRatio: "10/11" },
          allowTransparency: true,
          frameBorder: "0",
          title: "Lichess Puzzles"
        },
        void 0,
        false,
        {
          fileName: "/app/src/pages/Chess.jsx?raw=",
          lineNumber: 135,
          columnNumber: 17
        },
        this
      ) }, void 0, false, {
        fileName: "/app/src/pages/Chess.jsx?raw=",
        lineNumber: 134,
        columnNumber: 15
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Chess.jsx?raw=",
        lineNumber: 133,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("p", { className: "text-center text-gray-500 text-xs mt-3", children: [
        "Puzzles powered by ",
        /* @__PURE__ */ jsxDEV("a", { href: "https://lichess.org/training", target: "_blank", rel: "noopener noreferrer", className: "text-amber-400 hover:underline", children: "Lichess Training" }, void 0, false, {
          fileName: "/app/src/pages/Chess.jsx?raw=",
          lineNumber: 145,
          columnNumber: 34
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Chess.jsx?raw=",
        lineNumber: 144,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Chess.jsx?raw=",
      lineNumber: 132,
      columnNumber: 9
    }, this),
    activeTab === "play" && /* @__PURE__ */ jsxDEV("div", { className: "grid md:grid-cols-2 gap-4", children: PLAY_MODES.map(
      (mode) => /* @__PURE__ */ jsxDEV("a", { href: mode.link, target: "_blank", rel: "noopener noreferrer", className: "block group", children: /* @__PURE__ */ jsxDEV(Card, { className: `border-2 ${mode.bg} hover:shadow-xl transition-all duration-300 group-hover:scale-105 cursor-pointer h-full`, children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-6", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "flex items-start justify-between mb-4", children: [
          /* @__PURE__ */ jsxDEV("div", { className: `w-12 h-12 bg-gradient-to-r ${mode.color} rounded-xl flex items-center justify-center shadow-lg`, children: /* @__PURE__ */ jsxDEV(mode.icon, { className: "w-6 h-6 text-white" }, void 0, false, {
            fileName: "/app/src/pages/Chess.jsx?raw=",
            lineNumber: 158,
            columnNumber: 25
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/Chess.jsx?raw=",
            lineNumber: 157,
            columnNumber: 23
          }, this),
          /* @__PURE__ */ jsxDEV(Badge, { className: mode.badgeColor, children: mode.badge }, void 0, false, {
            fileName: "/app/src/pages/Chess.jsx?raw=",
            lineNumber: 160,
            columnNumber: 23
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Chess.jsx?raw=",
          lineNumber: 156,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV("h3", { className: `font-bold text-lg mb-1 ${mode.textColor}`, children: mode.title }, void 0, false, {
          fileName: "/app/src/pages/Chess.jsx?raw=",
          lineNumber: 162,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-gray-600 text-sm mb-4", children: mode.description }, void 0, false, {
          fileName: "/app/src/pages/Chess.jsx?raw=",
          lineNumber: 163,
          columnNumber: 21
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: `flex items-center gap-1 text-sm font-medium ${mode.textColor}`, children: [
          /* @__PURE__ */ jsxDEV(ExternalLink, { className: "w-3 h-3" }, void 0, false, {
            fileName: "/app/src/pages/Chess.jsx?raw=",
            lineNumber: 165,
            columnNumber: 23
          }, this),
          "Open on Lichess"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Chess.jsx?raw=",
          lineNumber: 164,
          columnNumber: 21
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Chess.jsx?raw=",
        lineNumber: 155,
        columnNumber: 19
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Chess.jsx?raw=",
        lineNumber: 154,
        columnNumber: 17
      }, this) }, mode.id, false, {
        fileName: "/app/src/pages/Chess.jsx?raw=",
        lineNumber: 153,
        columnNumber: 11
      }, this)
    ) }, void 0, false, {
      fileName: "/app/src/pages/Chess.jsx?raw=",
      lineNumber: 151,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/Chess.jsx?raw=",
    lineNumber: 81,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/Chess.jsx?raw=",
    lineNumber: 80,
    columnNumber: 5
  }, this);
}