function TOS() {
  _s();
  const [user, setUser] = useState(null);
  const [editingKey, setEditingKey] = useState(null);
  const [editContent, setEditContent] = useState("");
  const queryClient = useQueryClient();
  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {
    });
  }, []);
  const { data: pageContents = [] } = useQuery({
    queryKey: ["pageContents"],
    queryFn: () => base44.entities.PageContent.list()
  });
  const saveMutation = useMutation({
    mutationFn: async ({ key, content }) => {
      const existing = pageContents.find((p) => p.page_key === key);
      if (existing) {
        return base44.entities.PageContent.update(existing.id, {
          content,
          last_edited_by_name: user?.username || user?.full_name
        });
      } else {
        return base44.entities.PageContent.create({
          page_key: key,
          title: DEFAULTS[key].title,
          content,
          last_edited_by_name: user?.username || user?.full_name
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries(["pageContents"]);
      setEditingKey(null);
    }
  });
  const getContent = (key) => {
    const found = pageContents.find((p) => p.page_key === key);
    return found?.content || DEFAULTS[key]?.content || "";
  };
  const isAdmin = user?.role === "admin";
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-4xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "mb-8", children: [
      /* @__PURE__ */ jsxDEV("h1", { className: "text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2", children: "Terms & Guidelines" }, void 0, false, {
        fileName: "/app/src/pages/TOS.jsx?raw=",
        lineNumber: 195,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("p", { className: "text-gray-600", children: "Our community standards and rules" }, void 0, false, {
        fileName: "/app/src/pages/TOS.jsx?raw=",
        lineNumber: 198,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/TOS.jsx?raw=",
      lineNumber: 194,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(Tabs, { defaultValue: "tos", children: [
      /* @__PURE__ */ jsxDEV(TabsList, { className: "bg-white/80 backdrop-blur-sm mb-6", children: TABS.map(
        (tab) => /* @__PURE__ */ jsxDEV(TabsTrigger, { value: tab.key, className: "gap-2", children: [
          /* @__PURE__ */ jsxDEV(tab.icon, { className: "w-4 h-4" }, void 0, false, {
            fileName: "/app/src/pages/TOS.jsx?raw=",
            lineNumber: 205,
            columnNumber: 17
          }, this),
          tab.label
        ] }, tab.key, true, {
          fileName: "/app/src/pages/TOS.jsx?raw=",
          lineNumber: 204,
          columnNumber: 13
        }, this)
      ) }, void 0, false, {
        fileName: "/app/src/pages/TOS.jsx?raw=",
        lineNumber: 202,
        columnNumber: 11
      }, this),
      TABS.map(
        (tab) => /* @__PURE__ */ jsxDEV(TabsContent, { value: tab.key, children: /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/80 backdrop-blur-sm", children: [
          /* @__PURE__ */ jsxDEV(CardHeader, { children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between", children: [
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV(CardTitle, { className: "text-2xl", children: DEFAULTS[tab.key].title }, void 0, false, {
                fileName: "/app/src/pages/TOS.jsx?raw=",
                lineNumber: 217,
                columnNumber: 23
              }, this),
              pageContents.find((p) => p.page_key === tab.key)?.last_edited_by_name && /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-400 mt-1", children: [
                "Last edited by ",
                pageContents.find((p) => p.page_key === tab.key).last_edited_by_name
              ] }, void 0, true, {
                fileName: "/app/src/pages/TOS.jsx?raw=",
                lineNumber: 219,
                columnNumber: 21
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/TOS.jsx?raw=",
              lineNumber: 216,
              columnNumber: 21
            }, this),
            isAdmin && editingKey !== tab.key && /* @__PURE__ */ jsxDEV(Button, { variant: "outline", size: "sm", onClick: () => {
              setEditContent(getContent(tab.key));
              setEditingKey(tab.key);
            }, children: [
              /* @__PURE__ */ jsxDEV(Edit, { className: "w-4 h-4 mr-2" }, void 0, false, {
                fileName: "/app/src/pages/TOS.jsx?raw=",
                lineNumber: 226,
                columnNumber: 25
              }, this),
              "Edit"
            ] }, void 0, true, {
              fileName: "/app/src/pages/TOS.jsx?raw=",
              lineNumber: 225,
              columnNumber: 19
            }, this),
            isAdmin && editingKey === tab.key && /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2", children: [
              /* @__PURE__ */ jsxDEV(Button, { size: "sm", onClick: () => saveMutation.mutate({ key: tab.key, content: editContent }), className: "bg-green-600 hover:bg-green-700", disabled: saveMutation.isPending, children: [
                /* @__PURE__ */ jsxDEV(Save, { className: "w-4 h-4 mr-1" }, void 0, false, {
                  fileName: "/app/src/pages/TOS.jsx?raw=",
                  lineNumber: 233,
                  columnNumber: 27
                }, this),
                " Save"
              ] }, void 0, true, {
                fileName: "/app/src/pages/TOS.jsx?raw=",
                lineNumber: 232,
                columnNumber: 25
              }, this),
              /* @__PURE__ */ jsxDEV(Button, { size: "sm", variant: "outline", onClick: () => setEditingKey(null), children: /* @__PURE__ */ jsxDEV(X, { className: "w-4 h-4" }, void 0, false, {
                fileName: "/app/src/pages/TOS.jsx?raw=",
                lineNumber: 236,
                columnNumber: 27
              }, this) }, void 0, false, {
                fileName: "/app/src/pages/TOS.jsx?raw=",
                lineNumber: 235,
                columnNumber: 25
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/TOS.jsx?raw=",
              lineNumber: 231,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/TOS.jsx?raw=",
            lineNumber: 215,
            columnNumber: 19
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/TOS.jsx?raw=",
            lineNumber: 214,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(CardContent, { children: editingKey === tab.key ? /* @__PURE__ */ jsxDEV("div", { className: "space-y-2", children: [
            /* @__PURE__ */ jsxDEV("p", { className: "text-xs text-gray-500", children: "Supports Markdown formatting" }, void 0, false, {
              fileName: "/app/src/pages/TOS.jsx?raw=",
              lineNumber: 245,
              columnNumber: 23
            }, this),
            /* @__PURE__ */ jsxDEV(
              Textarea,
              {
                value: editContent,
                onChange: (e) => setEditContent(e.target.value),
                rows: 24,
                className: "font-mono text-sm"
              },
              void 0,
              false,
              {
                fileName: "/app/src/pages/TOS.jsx?raw=",
                lineNumber: 246,
                columnNumber: 23
              },
              this
            )
          ] }, void 0, true, {
            fileName: "/app/src/pages/TOS.jsx?raw=",
            lineNumber: 244,
            columnNumber: 17
          }, this) : /* @__PURE__ */ jsxDEV("div", { className: "prose prose-sm max-w-none text-gray-700", children: /* @__PURE__ */ jsxDEV(ReactMarkdown, { children: getContent(tab.key) }, void 0, false, {
            fileName: "/app/src/pages/TOS.jsx?raw=",
            lineNumber: 255,
            columnNumber: 23
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/TOS.jsx?raw=",
            lineNumber: 254,
            columnNumber: 17
          }, this) }, void 0, false, {
            fileName: "/app/src/pages/TOS.jsx?raw=",
            lineNumber: 242,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/TOS.jsx?raw=",
          lineNumber: 213,
          columnNumber: 15
        }, this) }, tab.key, false, {
          fileName: "/app/src/pages/TOS.jsx?raw=",
          lineNumber: 212,
          columnNumber: 11
        }, this)
      )
    ] }, void 0, true, {
      fileName: "/app/src/pages/TOS.jsx?raw=",
      lineNumber: 201,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/TOS.jsx?raw=",
    lineNumber: 193,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/TOS.jsx?raw=",
    lineNumber: 192,
    columnNumber: 5
  }, this);
}