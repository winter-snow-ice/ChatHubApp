function PublicAPI() {
  _s2();
  const [activeExample, setActiveExample] = useState(null);
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-4xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "mb-10 text-center", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl mb-4 shadow-2xl", children: /* @__PURE__ */ jsxDEV(Code2, { className: "w-8 h-8 text-white" }, void 0, false, {
        fileName: "/app/src/pages/PublicAPI.jsx?raw=",
        lineNumber: 97,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/PublicAPI.jsx?raw=",
        lineNumber: 96,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("h1", { className: "text-4xl font-bold text-white mb-2", children: "Public API" }, void 0, false, {
        fileName: "/app/src/pages/PublicAPI.jsx?raw=",
        lineNumber: 99,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("p", { className: "text-gray-400 text-lg", children: "Access ChatHub community data via REST API" }, void 0, false, {
        fileName: "/app/src/pages/PublicAPI.jsx?raw=",
        lineNumber: 100,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-center gap-4 mt-4", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 text-green-400 text-sm", children: [
          /* @__PURE__ */ jsxDEV(Globe, { className: "w-4 h-4" }, void 0, false, {
            fileName: "/app/src/pages/PublicAPI.jsx?raw=",
            lineNumber: 103,
            columnNumber: 15
          }, this),
          "Public endpoints — no auth required"
        ] }, void 0, true, {
          fileName: "/app/src/pages/PublicAPI.jsx?raw=",
          lineNumber: 102,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 text-yellow-400 text-sm", children: [
          /* @__PURE__ */ jsxDEV(Zap, { className: "w-4 h-4" }, void 0, false, {
            fileName: "/app/src/pages/PublicAPI.jsx?raw=",
            lineNumber: 107,
            columnNumber: 15
          }, this),
          "JSON responses"
        ] }, void 0, true, {
          fileName: "/app/src/pages/PublicAPI.jsx?raw=",
          lineNumber: 106,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/PublicAPI.jsx?raw=",
        lineNumber: 101,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/PublicAPI.jsx?raw=",
      lineNumber: 95,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(Card, { className: "bg-slate-800/80 border-slate-700 mb-8", children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-5", children: [
      /* @__PURE__ */ jsxDEV("p", { className: "text-gray-400 text-sm mb-2 font-semibold uppercase tracking-wider", children: "Base URL" }, void 0, false, {
        fileName: "/app/src/pages/PublicAPI.jsx?raw=",
        lineNumber: 116,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3 bg-slate-900 rounded-lg px-4 py-3", children: [
        /* @__PURE__ */ jsxDEV("code", { className: "text-green-400 font-mono flex-1 text-sm", children: BASE_URL }, void 0, false, {
          fileName: "/app/src/pages/PublicAPI.jsx?raw=",
          lineNumber: 118,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV(CopyButton, { text: BASE_URL }, void 0, false, {
          fileName: "/app/src/pages/PublicAPI.jsx?raw=",
          lineNumber: 119,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/PublicAPI.jsx?raw=",
        lineNumber: 117,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/PublicAPI.jsx?raw=",
      lineNumber: 115,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/PublicAPI.jsx?raw=",
      lineNumber: 114,
      columnNumber: 9
    }, this),
    ENDPOINTS.map(
      (group) => /* @__PURE__ */ jsxDEV(Card, { className: "bg-slate-800/80 border-slate-700 mb-6", children: [
        /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-slate-700 pb-4", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "text-white flex items-center gap-3", children: [
          /* @__PURE__ */ jsxDEV(Badge, { className: group.color, children: group.category }, void 0, false, {
            fileName: "/app/src/pages/PublicAPI.jsx?raw=",
            lineNumber: 129,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("span", { className: "text-base", children: [
            group.category,
            " Endpoints"
          ] }, void 0, true, {
            fileName: "/app/src/pages/PublicAPI.jsx?raw=",
            lineNumber: 130,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/PublicAPI.jsx?raw=",
          lineNumber: 128,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/PublicAPI.jsx?raw=",
          lineNumber: 127,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(CardContent, { className: "p-0", children: group.endpoints.map(
          (ep, i) => /* @__PURE__ */ jsxDEV(
            "div",
            {
              className: "border-b border-slate-700/50 last:border-b-0 px-5 py-4 hover:bg-slate-700/30 transition-colors",
              children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-start gap-3", children: [
                /* @__PURE__ */ jsxDEV(Badge, { className: `${METHOD_COLORS[ep.method]} text-white text-xs shrink-0 mt-0.5`, children: ep.method }, void 0, false, {
                  fileName: "/app/src/pages/PublicAPI.jsx?raw=",
                  lineNumber: 140,
                  columnNumber: 21
                }, this),
                /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0", children: [
                  /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 mb-1", children: [
                    /* @__PURE__ */ jsxDEV("code", { className: "text-amber-300 font-mono text-sm break-all", children: ep.path }, void 0, false, {
                      fileName: "/app/src/pages/PublicAPI.jsx?raw=",
                      lineNumber: 145,
                      columnNumber: 25
                    }, this),
                    /* @__PURE__ */ jsxDEV(CopyButton, { text: `${BASE_URL}${ep.path}` }, void 0, false, {
                      fileName: "/app/src/pages/PublicAPI.jsx?raw=",
                      lineNumber: 146,
                      columnNumber: 25
                    }, this),
                    !ep.auth && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-green-900 text-green-300 text-xs", children: "Public" }, void 0, false, {
                      fileName: "/app/src/pages/PublicAPI.jsx?raw=",
                      lineNumber: 148,
                      columnNumber: 21
                    }, this),
                    ep.auth && /* @__PURE__ */ jsxDEV(Badge, { className: "bg-yellow-900 text-yellow-300 text-xs flex items-center gap-1", children: [
                      /* @__PURE__ */ jsxDEV(Lock, { className: "w-2 h-2" }, void 0, false, {
                        fileName: "/app/src/pages/PublicAPI.jsx?raw=",
                        lineNumber: 152,
                        columnNumber: 29
                      }, this),
                      " Auth"
                    ] }, void 0, true, {
                      fileName: "/app/src/pages/PublicAPI.jsx?raw=",
                      lineNumber: 151,
                      columnNumber: 21
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/PublicAPI.jsx?raw=",
                    lineNumber: 144,
                    columnNumber: 23
                  }, this),
                  /* @__PURE__ */ jsxDEV("p", { className: "text-gray-400 text-sm", children: ep.description }, void 0, false, {
                    fileName: "/app/src/pages/PublicAPI.jsx?raw=",
                    lineNumber: 156,
                    columnNumber: 23
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/PublicAPI.jsx?raw=",
                  lineNumber: 143,
                  columnNumber: 21
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/PublicAPI.jsx?raw=",
                lineNumber: 139,
                columnNumber: 19
              }, this)
            },
            i,
            false,
            {
              fileName: "/app/src/pages/PublicAPI.jsx?raw=",
              lineNumber: 135,
              columnNumber: 13
            },
            this
          )
        ) }, void 0, false, {
          fileName: "/app/src/pages/PublicAPI.jsx?raw=",
          lineNumber: 133,
          columnNumber: 13
        }, this)
      ] }, group.category, true, {
        fileName: "/app/src/pages/PublicAPI.jsx?raw=",
        lineNumber: 126,
        columnNumber: 9
      }, this)
    ),
    /* @__PURE__ */ jsxDEV(Card, { className: "bg-slate-800/80 border-slate-700 mb-6", children: [
      /* @__PURE__ */ jsxDEV(CardHeader, { className: "border-b border-slate-700", children: /* @__PURE__ */ jsxDEV(CardTitle, { className: "text-white text-base", children: "Example Usage" }, void 0, false, {
        fileName: "/app/src/pages/PublicAPI.jsx?raw=",
        lineNumber: 168,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/PublicAPI.jsx?raw=",
        lineNumber: 167,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(CardContent, { className: "p-5", children: [
        /* @__PURE__ */ jsxDEV("p", { className: "text-gray-400 text-sm mb-3", children: "Fetch forum categories with JavaScript:" }, void 0, false, {
          fileName: "/app/src/pages/PublicAPI.jsx?raw=",
          lineNumber: 171,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { className: "bg-slate-900 rounded-lg p-4 relative", children: [
          /* @__PURE__ */ jsxDEV(CopyButton, { text: `fetch('${BASE_URL}/api/ForumCategory/list')
  .then(r => r.json())
  .then(data => console.log(data));` }, void 0, false, {
            fileName: "/app/src/pages/PublicAPI.jsx?raw=",
            lineNumber: 173,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("pre", { className: "text-green-300 font-mono text-sm whitespace-pre-wrap", children: `fetch('${BASE_URL}/api/ForumCategory/list')
  .then(r => r.json())
  .then(data => console.log(data));` }, void 0, false, {
            fileName: "/app/src/pages/PublicAPI.jsx?raw=",
            lineNumber: 174,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/PublicAPI.jsx?raw=",
          lineNumber: 172,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/PublicAPI.jsx?raw=",
        lineNumber: 170,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/PublicAPI.jsx?raw=",
      lineNumber: 166,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV("p", { className: "text-center text-gray-600 text-sm", children: "All data is read-only via public endpoints. For write access, authentication is required." }, void 0, false, {
      fileName: "/app/src/pages/PublicAPI.jsx?raw=",
      lineNumber: 183,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/PublicAPI.jsx?raw=",
    lineNumber: 93,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/PublicAPI.jsx?raw=",
    lineNumber: 92,
    columnNumber: 5
  }, this);
}