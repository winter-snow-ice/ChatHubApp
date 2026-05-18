function Polls() {
  _s();
  const [user, setUser] = useState(null);
  const [showCreate, setShowCreate] = useState(false);
  const queryClient = useQueryClient();
  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {
    });
  }, []);
  const { data: polls = [] } = useQuery({
    queryKey: ["polls"],
    queryFn: () => base44.entities.Poll.list("-created_date", 50),
    refetchInterval: 5e3,
    initialData: []
  });
  const voteMutation = useMutation({
    mutationFn: async ({ poll, optionId }) => {
      const updatedOptions = poll.options.map((opt) => {
        let votes = opt.votes || [];
        if (!poll.allow_multiple) {
          votes = votes.filter((v) => v !== user.id);
        }
        if (opt.id === optionId) {
          if (votes.includes(user.id)) {
            votes = votes.filter((v) => v !== user.id);
          } else {
            votes = [...votes, user.id];
          }
        }
        return { ...opt, votes };
      });
      return base44.entities.Poll.update(poll.id, { options: updatedOptions });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["polls"] })
  });
  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.Poll.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["polls"] })
  });
  const isAdmin = user?.role === "admin";
  const activePolls = polls.filter((p) => p.is_active && (!p.ends_at || new Date(p.ends_at) > /* @__PURE__ */ new Date()));
  const closedPolls = polls.filter((p) => !p.is_active || p.ends_at && new Date(p.ends_at) <= /* @__PURE__ */ new Date());
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-6 bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "max-w-4xl mx-auto", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between mb-8", children: [
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-gray-900 flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(BarChart2, { className: "w-8 h-8 text-purple-500" }, void 0, false, {
              fileName: "/app/src/pages/Polls.jsx?raw=",
              lineNumber: 89,
              columnNumber: 15
            }, this),
            " Community Polls"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Polls.jsx?raw=",
            lineNumber: 88,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500 mt-1", children: "Vote and see real-time results" }, void 0, false, {
            fileName: "/app/src/pages/Polls.jsx?raw=",
            lineNumber: 91,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Polls.jsx?raw=",
          lineNumber: 87,
          columnNumber: 11
        }, this),
        isAdmin && /* @__PURE__ */ jsxDEV(
          Button,
          {
            onClick: () => setShowCreate(true),
            className: "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600",
            children: [
              /* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4 mr-2" }, void 0, false, {
                fileName: "/app/src/pages/Polls.jsx?raw=",
                lineNumber: 98,
                columnNumber: 15
              }, this),
              " Create Poll"
            ]
          },
          void 0,
          true,
          {
            fileName: "/app/src/pages/Polls.jsx?raw=",
            lineNumber: 94,
            columnNumber: 11
          },
          this
        )
      ] }, void 0, true, {
        fileName: "/app/src/pages/Polls.jsx?raw=",
        lineNumber: 86,
        columnNumber: 9
      }, this),
      /* @__PURE__ */ jsxDEV(Tabs, { defaultValue: "active", children: [
        /* @__PURE__ */ jsxDEV(TabsList, { className: "mb-6", children: [
          /* @__PURE__ */ jsxDEV(TabsTrigger, { value: "active", children: [
            "Active Polls (",
            activePolls.length,
            ")"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Polls.jsx?raw=",
            lineNumber: 105,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV(TabsTrigger, { value: "closed", children: [
            "Closed (",
            closedPolls.length,
            ")"
          ] }, void 0, true, {
            fileName: "/app/src/pages/Polls.jsx?raw=",
            lineNumber: 106,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV(TabsTrigger, { value: "history", children: "My Vote History" }, void 0, false, {
            fileName: "/app/src/pages/Polls.jsx?raw=",
            lineNumber: 107,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Polls.jsx?raw=",
          lineNumber: 104,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(TabsContent, { value: "active", className: "space-y-6", children: activePolls.length === 0 ? /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/80 p-12 text-center", children: [
          /* @__PURE__ */ jsxDEV(Vote, { className: "w-12 h-12 mx-auto mb-3 text-gray-300" }, void 0, false, {
            fileName: "/app/src/pages/Polls.jsx?raw=",
            lineNumber: 113,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "No active polls right now." }, void 0, false, {
            fileName: "/app/src/pages/Polls.jsx?raw=",
            lineNumber: 114,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Polls.jsx?raw=",
          lineNumber: 112,
          columnNumber: 13
        }, this) : activePolls.map(
          (poll) => /* @__PURE__ */ jsxDEV(
            PollCard,
            {
              poll,
              user,
              isAdmin,
              onVote: (optionId) => voteMutation.mutate({ poll, optionId }),
              onDelete: () => deleteMutation.mutate(poll.id),
              onClose: () => base44.entities.Poll.update(poll.id, { is_active: false }).then(() => queryClient.invalidateQueries({ queryKey: ["polls"] }))
            },
            poll.id,
            false,
            {
              fileName: "/app/src/pages/Polls.jsx?raw=",
              lineNumber: 118,
              columnNumber: 13
            },
            this
          )
        ) }, void 0, false, {
          fileName: "/app/src/pages/Polls.jsx?raw=",
          lineNumber: 110,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(TabsContent, { value: "closed", className: "space-y-6", children: closedPolls.length === 0 ? /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/80 p-12 text-center", children: /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "No closed polls yet." }, void 0, false, {
          fileName: "/app/src/pages/Polls.jsx?raw=",
          lineNumber: 134,
          columnNumber: 17
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Polls.jsx?raw=",
          lineNumber: 133,
          columnNumber: 13
        }, this) : closedPolls.map(
          (poll) => /* @__PURE__ */ jsxDEV(
            PollCard,
            {
              poll,
              user,
              isAdmin,
              onVote: null,
              onDelete: () => deleteMutation.mutate(poll.id),
              closed: true
            },
            poll.id,
            false,
            {
              fileName: "/app/src/pages/Polls.jsx?raw=",
              lineNumber: 138,
              columnNumber: 13
            },
            this
          )
        ) }, void 0, false, {
          fileName: "/app/src/pages/Polls.jsx?raw=",
          lineNumber: 131,
          columnNumber: 11
        }, this),
        /* @__PURE__ */ jsxDEV(TabsContent, { value: "history", children: /* @__PURE__ */ jsxDEV(MyVoteHistory, { polls, user }, void 0, false, {
          fileName: "/app/src/pages/Polls.jsx?raw=",
          lineNumber: 152,
          columnNumber: 13
        }, this) }, void 0, false, {
          fileName: "/app/src/pages/Polls.jsx?raw=",
          lineNumber: 151,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Polls.jsx?raw=",
        lineNumber: 103,
        columnNumber: 9
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Polls.jsx?raw=",
      lineNumber: 85,
      columnNumber: 7
    }, this),
    showCreate && /* @__PURE__ */ jsxDEV(
      CreatePollDialog,
      {
        user,
        onClose: () => setShowCreate(false),
        onCreated: () => {
          queryClient.invalidateQueries({ queryKey: ["polls"] });
          setShowCreate(false);
        }
      },
      void 0,
      false,
      {
        fileName: "/app/src/pages/Polls.jsx?raw=",
        lineNumber: 158,
        columnNumber: 7
      },
      this
    )
  ] }, void 0, true, {
    fileName: "/app/src/pages/Polls.jsx?raw=",
    lineNumber: 84,
    columnNumber: 5
  }, this);
}