function Support() {
  _s();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  useEffect(() => {
    const fetchUser = async () => {
      try {
        const u = await base44.auth.me();
        setUser(u);
      } catch (e) {
        console.error(e);
      }
      setLoading(false);
    };
    fetchUser();
  }, []);
  if (loading) {
    return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(Loader2, { className: "w-8 h-8 animate-spin text-purple-500" }, void 0, false, {
      fileName: "/app/src/pages/Support.jsx?raw=",
      lineNumber: 50,
      columnNumber: 75
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Support.jsx?raw=",
      lineNumber: 50,
      columnNumber: 12
    }, this);
  }
  if (user?.role === "admin" || user?.is_support_staff) {
    return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gray-50", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-6xl mx-auto", children: /* @__PURE__ */ jsxDEV(ImprovedSupportDashboard, {}, void 0, false, {
      fileName: "/app/src/pages/Support.jsx?raw=",
      lineNumber: 58,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Support.jsx?raw=",
      lineNumber: 57,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Support.jsx?raw=",
      lineNumber: 56,
      columnNumber: 7
    }, this);
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gray-50", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-4xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "mb-8", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxDEV(LifeBuoy, { className: "w-6 h-6 text-white" }, void 0, false, {
          fileName: "/app/src/pages/Support.jsx?raw=",
          lineNumber: 72,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Support.jsx?raw=",
          lineNumber: 71,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-gray-900", children: "Support" }, void 0, false, {
            fileName: "/app/src/pages/Support.jsx?raw=",
            lineNumber: 75,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "We're here to help." }, void 0, false, {
            fileName: "/app/src/pages/Support.jsx?raw=",
            lineNumber: 76,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Support.jsx?raw=",
          lineNumber: 74,
          columnNumber: 15
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Support.jsx?raw=",
        lineNumber: 70,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV(
        Button,
        {
          onClick: () => setCreateDialogOpen(true),
          className: "bg-blue-600 hover:bg-blue-700",
          children: [
            /* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4 mr-2" }, void 0, false, {
              fileName: "/app/src/pages/Support.jsx?raw=",
              lineNumber: 83,
              columnNumber: 15
            }, this),
            "Create Ticket"
          ]
        },
        void 0,
        true,
        {
          fileName: "/app/src/pages/Support.jsx?raw=",
          lineNumber: 79,
          columnNumber: 13
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/app/src/pages/Support.jsx?raw=",
      lineNumber: 69,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Support.jsx?raw=",
      lineNumber: 68,
      columnNumber: 9
    }, this),
    selectedTicket ? /* @__PURE__ */ jsxDEV(
      TicketDetail,
      {
        ticket: selectedTicket,
        onBack: () => setSelectedTicket(null),
        isStaff: false
      },
      void 0,
      false,
      {
        fileName: "/app/src/pages/Support.jsx?raw=",
        lineNumber: 90,
        columnNumber: 9
      },
      this
    ) : /* @__PURE__ */ jsxDEV(SupportTicketList, { onSelectTicket: setSelectedTicket }, void 0, false, {
      fileName: "/app/src/pages/Support.jsx?raw=",
      lineNumber: 96,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(
      CreateTicketDialog,
      {
        open: createDialogOpen,
        onOpenChange: setCreateDialogOpen,
        user
      },
      void 0,
      false,
      {
        fileName: "/app/src/pages/Support.jsx?raw=",
        lineNumber: 99,
        columnNumber: 9
      },
      this
    )
  ] }, void 0, true, {
    fileName: "/app/src/pages/Support.jsx?raw=",
    lineNumber: 67,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/Support.jsx?raw=",
    lineNumber: 66,
    columnNumber: 5
  }, this);
}