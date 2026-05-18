function Home() {
  _s();
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const navigate = useNavigate();
  useEffect(() => {
    const checkAuth = async () => {
      const auth = await base44.auth.isAuthenticated();
      setIsAuthenticated(auth);
      if (auth) {
        navigate(createPageUrl("Chat"));
      }
    };
    checkAuth();
  }, [navigate]);
  if (isAuthenticated === null) {
    return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50" }, void 0, false, {
      fileName: "/app/src/pages/Home.jsx?raw=",
      lineNumber: 44,
      columnNumber: 12
    }, this);
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-purple-600 via-pink-500 to-blue-600", children: /* @__PURE__ */ jsxDEV(Card, { className: "max-w-md w-full bg-white/95 backdrop-blur-xl shadow-2xl", children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-8 text-center", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "w-20 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full mx-auto mb-6 flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxDEV(MessageCircle, { className: "w-12 h-12 text-white" }, void 0, false, {
      fileName: "/app/src/pages/Home.jsx?raw=",
      lineNumber: 52,
      columnNumber: 13
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Home.jsx?raw=",
      lineNumber: 51,
      columnNumber: 11
    }, this),
    /* @__PURE__ */ jsxDEV("h1", { className: "text-4xl font-bold text-gray-900 mb-3", children: "Welcome to ChatHub" }, void 0, false, {
      fileName: "/app/src/pages/Home.jsx?raw=",
      lineNumber: 54,
      columnNumber: 11
    }, this),
    /* @__PURE__ */ jsxDEV("p", { className: "text-gray-600 mb-8", children: "Connect, chat, and engage with your community" }, void 0, false, {
      fileName: "/app/src/pages/Home.jsx?raw=",
      lineNumber: 55,
      columnNumber: 11
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "space-y-4 mb-8", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3 text-left", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(Users, { className: "w-5 h-5 text-purple-600" }, void 0, false, {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 60,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 59,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("p", { className: "font-semibold text-gray-900", children: "Community Chat" }, void 0, false, {
            fileName: "/app/src/pages/Home.jsx?raw=",
            lineNumber: 63,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500", children: "Join the conversation" }, void 0, false, {
            fileName: "/app/src/pages/Home.jsx?raw=",
            lineNumber: 64,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 62,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Home.jsx?raw=",
        lineNumber: 58,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3 text-left", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(Crown, { className: "w-5 h-5 text-yellow-600" }, void 0, false, {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 69,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 68,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("p", { className: "font-semibold text-gray-900", children: "Premium Features" }, void 0, false, {
            fileName: "/app/src/pages/Home.jsx?raw=",
            lineNumber: 72,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500", children: "Exclusive perks & badges" }, void 0, false, {
            fileName: "/app/src/pages/Home.jsx?raw=",
            lineNumber: 73,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 71,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Home.jsx?raw=",
        lineNumber: 67,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3 text-left", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(Sparkles, { className: "w-5 h-5 text-pink-600" }, void 0, false, {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 78,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 77,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("p", { className: "font-semibold text-gray-900", children: "Achievements" }, void 0, false, {
            fileName: "/app/src/pages/Home.jsx?raw=",
            lineNumber: 81,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500", children: "Level up & earn rewards" }, void 0, false, {
            fileName: "/app/src/pages/Home.jsx?raw=",
            lineNumber: 82,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 80,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Home.jsx?raw=",
        lineNumber: 76,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Home.jsx?raw=",
      lineNumber: 57,
      columnNumber: 11
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "space-y-3", children: [
      /* @__PURE__ */ jsxDEV(
        Button,
        {
          onClick: () => base44.auth.redirectToLogin(window.location.origin),
          className: "w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-semibold py-6 text-lg shadow-lg",
          children: [
            /* @__PURE__ */ jsxDEV(Lock, { className: "w-5 h-5 mr-2" }, void 0, false, {
              fileName: "/app/src/pages/Home.jsx?raw=",
              lineNumber: 92,
              columnNumber: 15
            }, this),
            "Login or Sign Up"
          ]
        },
        void 0,
        true,
        {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 88,
          columnNumber: 13
        },
        this
      ),
      /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-500", children: "Create an account to access ChatHub" }, void 0, false, {
        fileName: "/app/src/pages/Home.jsx?raw=",
        lineNumber: 95,
        columnNumber: 13
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Home.jsx?raw=",
      lineNumber: 87,
      columnNumber: 11
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "mt-6 border border-gray-200 rounded-xl p-4 bg-gray-50 flex items-center gap-3", children: [
      /* @__PURE__ */ jsxDEV(
        "img",
        {
          alt: "ChathubApp",
          src: "https://ph-files.imgix.net/561c4824-b795-4c94-99ea-5a3d04173dd4.png?auto=format&fit=crop&w=80&h=80",
          className: "w-14 h-14 rounded-lg object-cover flex-shrink-0"
        },
        void 0,
        false,
        {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 100,
          columnNumber: 13
        },
        this
      ),
      /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0 text-left", children: [
        /* @__PURE__ */ jsxDEV("h3", { className: "font-semibold text-gray-900 text-base truncate", children: "ChathubApp" }, void 0, false, {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 106,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500 leading-snug line-clamp-2", children: "A wonderful chatty place" }, void 0, false, {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 107,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Home.jsx?raw=",
        lineNumber: 105,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV(
        "a",
        {
          href: "https://www.producthunt.com/products/chathubapp?embed=true&utm_source=embed&utm_medium=post_embed",
          target: "_blank",
          rel: "noopener noreferrer",
          className: "flex-shrink-0 inline-flex items-center gap-1 px-3 py-2 bg-[#FF6154] text-white rounded-lg text-xs font-semibold hover:bg-[#e55548] transition-colors",
          children: "Product Hunt →"
        },
        void 0,
        false,
        {
          fileName: "/app/src/pages/Home.jsx?raw=",
          lineNumber: 109,
          columnNumber: 13
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/app/src/pages/Home.jsx?raw=",
      lineNumber: 99,
      columnNumber: 11
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/Home.jsx?raw=",
    lineNumber: 50,
    columnNumber: 9
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/Home.jsx?raw=",
    lineNumber: 49,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/Home.jsx?raw=",
    lineNumber: 48,
    columnNumber: 5
  }, this);
}