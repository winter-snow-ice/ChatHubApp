function Groups() {
  _s();
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  React.useEffect(() => {
    base44.auth.me().then(setCurrentUser).catch(console.error);
  }, []);
  const { data: groups = [], isLoading } = useQuery({
    queryKey: ["groups"],
    queryFn: () => base44.entities.Group.list(),
    initialData: []
  });
  if (!currentUser) return /* @__PURE__ */ jsxDEV("div", { className: "p-8 text-center", children: "Loading..." }, void 0, false, {
    fileName: "/app/src/pages/Groups.jsx?raw=",
    lineNumber: 45,
    columnNumber: 28
  }, this);
  if (selectedGroup) {
    return /* @__PURE__ */ jsxDEV(GroupChat, { group: selectedGroup, currentUser, onBack: () => setSelectedGroup(null) }, void 0, false, {
      fileName: "/app/src/pages/Groups.jsx?raw=",
      lineNumber: 48,
      columnNumber: 12
    }, this);
  }
  const filteredGroups = groups.filter(
    (g) => g.name.toLowerCase().includes(searchTerm.toLowerCase())
  );
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gradient-to-br from-indigo-50 to-purple-50", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-5xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-3", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "w-12 h-12 bg-indigo-500 rounded-full flex items-center justify-center shadow-lg", children: /* @__PURE__ */ jsxDEV(Users, { className: "w-6 h-6 text-white" }, void 0, false, {
          fileName: "/app/src/pages/Groups.jsx?raw=",
          lineNumber: 61,
          columnNumber: 15
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Groups.jsx?raw=",
          lineNumber: 60,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-gray-900", children: "Groups" }, void 0, false, {
            fileName: "/app/src/pages/Groups.jsx?raw=",
            lineNumber: 64,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "Join communities and chat with others" }, void 0, false, {
            fileName: "/app/src/pages/Groups.jsx?raw=",
            lineNumber: 65,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Groups.jsx?raw=",
          lineNumber: 63,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Groups.jsx?raw=",
        lineNumber: 59,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2", children: /* @__PURE__ */ jsxDEV(CreateGroupDialog, { currentUser }, void 0, false, {
        fileName: "/app/src/pages/Groups.jsx?raw=",
        lineNumber: 69,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Groups.jsx?raw=",
        lineNumber: 68,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Groups.jsx?raw=",
      lineNumber: 58,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "relative mb-6", children: [
      /* @__PURE__ */ jsxDEV(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" }, void 0, false, {
        fileName: "/app/src/pages/Groups.jsx?raw=",
        lineNumber: 74,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(
        Input,
        {
          placeholder: "Search groups...",
          value: searchTerm,
          onChange: (e) => setSearchTerm(e.target.value),
          className: "pl-10 bg-white/80 border-indigo-100"
        },
        void 0,
        false,
        {
          fileName: "/app/src/pages/Groups.jsx?raw=",
          lineNumber: 75,
          columnNumber: 11
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/app/src/pages/Groups.jsx?raw=",
      lineNumber: 73,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "grid gap-4 md:grid-cols-2 lg:grid-cols-3", children: isLoading ? /* @__PURE__ */ jsxDEV("div", { className: "col-span-full text-center py-12 text-gray-500", children: "Loading groups..." }, void 0, false, {
      fileName: "/app/src/pages/Groups.jsx?raw=",
      lineNumber: 85,
      columnNumber: 11
    }, this) : filteredGroups.length === 0 ? /* @__PURE__ */ jsxDEV("div", { className: "col-span-full text-center py-12 text-gray-500 bg-white/50 rounded-xl border border-dashed border-gray-300", children: [
      "No groups found. ",
      currentUser.role === "admin" && "Create one!"
    ] }, void 0, true, {
      fileName: "/app/src/pages/Groups.jsx?raw=",
      lineNumber: 87,
      columnNumber: 11
    }, this) : filteredGroups.map((group) => {
      const isMember = group.members.includes(currentUser.id);
      return /* @__PURE__ */ jsxDEV(
        Card,
        {
          className: "cursor-pointer hover:shadow-lg transition-all hover:-translate-y-1 group bg-white/80 backdrop-blur-sm border-indigo-50",
          onClick: () => setSelectedGroup(group),
          children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-6", children: [
            /* @__PURE__ */ jsxDEV("div", { className: "flex items-start justify-between mb-4", children: [
              /* @__PURE__ */ jsxDEV("div", { className: "w-10 h-10 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-lg flex items-center justify-center text-indigo-600 font-bold text-lg", children: group.name[0] }, void 0, false, {
                fileName: "/app/src/pages/Groups.jsx?raw=",
                lineNumber: 101,
                columnNumber: 23
              }, this),
              isMember && /* @__PURE__ */ jsxDEV("span", { className: "bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium", children: "Member" }, void 0, false, {
                fileName: "/app/src/pages/Groups.jsx?raw=",
                lineNumber: 105,
                columnNumber: 21
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Groups.jsx?raw=",
              lineNumber: 100,
              columnNumber: 21
            }, this),
            /* @__PURE__ */ jsxDEV("h3", { className: "font-bold text-gray-900 mb-1 truncate", children: group.name }, void 0, false, {
              fileName: "/app/src/pages/Groups.jsx?raw=",
              lineNumber: 110,
              columnNumber: 21
            }, this),
            /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500 line-clamp-2 mb-4 h-10", children: group.description || "No description provided." }, void 0, false, {
              fileName: "/app/src/pages/Groups.jsx?raw=",
              lineNumber: 111,
              columnNumber: 21
            }, this),
            /* @__PURE__ */ jsxDEV("div", { className: "flex items-center text-xs text-gray-400", children: [
              /* @__PURE__ */ jsxDEV(Users, { className: "w-3 h-3 mr-1" }, void 0, false, {
                fileName: "/app/src/pages/Groups.jsx?raw=",
                lineNumber: 115,
                columnNumber: 23
              }, this),
              group.members.length,
              " members"
            ] }, void 0, true, {
              fileName: "/app/src/pages/Groups.jsx?raw=",
              lineNumber: 114,
              columnNumber: 21
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Groups.jsx?raw=",
            lineNumber: 99,
            columnNumber: 19
          }, this)
        },
        group.id,
        false,
        {
          fileName: "/app/src/pages/Groups.jsx?raw=",
          lineNumber: 94,
          columnNumber: 15
        },
        this
      );
    }) }, void 0, false, {
      fileName: "/app/src/pages/Groups.jsx?raw=",
      lineNumber: 83,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/Groups.jsx?raw=",
    lineNumber: 57,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/Groups.jsx?raw=",
    lineNumber: 56,
    columnNumber: 5
  }, this);
}