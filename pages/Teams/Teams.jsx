function Teams() {
  _s();
  const [user, setUser] = useState(null);
  const [selectedTeam, setSelectedTeam] = useState(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const queryClient = useQueryClient();
  useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
    };
    fetchUser();
  }, []);
  const { data: allTeams = [] } = useQuery({
    queryKey: ["teams"],
    queryFn: () => base44.entities.Team.list("-created_date"),
    refetchInterval: 5e3
  });
  const { data: myMemberships = [] } = useQuery({
    queryKey: ["myTeamMemberships", user?.id],
    queryFn: () => user ? base44.entities.TeamMember.filter({ user_id: user.id }) : [],
    enabled: !!user,
    refetchInterval: 5e3
  });
  const joinTeamMutation = useMutation({
    mutationFn: async ({ teamId, teamName }) => {
      await base44.entities.TeamMember.create({
        team_id: teamId,
        team_name: teamName,
        user_id: user.id,
        user_name: user.username || user.full_name,
        status: "approved"
      });
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries(["myTeamMemberships"]);
      queryClient.invalidateQueries(["teamMembers", variables.teamId]);
      const team = allTeams.find((t) => t.id === variables.teamId);
      if (team) {
        base44.entities.Team.update(variables.teamId, {
          member_count: (team.member_count || 1) + 1
        });
      }
      queryClient.invalidateQueries(["teams"]);
    }
  });
  const leaveTeamMutation = useMutation({
    mutationFn: async (teamId) => {
      const membership = myMemberships.find((m) => m.team_id === teamId);
      if (membership) {
        await base44.entities.TeamMember.delete(membership.id);
      }
    },
    onSuccess: (_, teamId) => {
      queryClient.invalidateQueries(["myTeamMemberships"]);
      queryClient.invalidateQueries(["teamMembers", teamId]);
      const team = allTeams.find((t) => t.id === teamId);
      if (team && team.member_count > 1) {
        base44.entities.Team.update(teamId, {
          member_count: team.member_count - 1
        });
      }
      queryClient.invalidateQueries(["teams"]);
      if (selectedTeam?.id === teamId) {
        setSelectedTeam(null);
      }
    }
  });
  const myTeams = allTeams.filter(
    (team) => myMemberships.some((m) => m.team_id === team.id)
  );
  const filteredTeams = allTeams.filter(
    (team) => team.name.toLowerCase().includes(searchQuery.toLowerCase()) || team.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );
  if (selectedTeam) {
    return /* @__PURE__ */ jsxDEV(
      TeamDetail,
      {
        team: selectedTeam,
        user,
        onBack: () => setSelectedTeam(null),
        isMember: myMemberships.some((m) => m.team_id === selectedTeam.id),
        onLeave: () => leaveTeamMutation.mutate(selectedTeam.id)
      },
      void 0,
      false,
      {
        fileName: "/app/src/pages/Teams.jsx?raw=",
        lineNumber: 118,
        columnNumber: 7
      },
      this
    );
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-7xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between mb-8", children: [
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("h1", { className: "text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2", children: "Chess Teams" }, void 0, false, {
          fileName: "/app/src/pages/Teams.jsx?raw=",
          lineNumber: 133,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-gray-600", children: "Join teams, compete together, and build your chess community" }, void 0, false, {
          fileName: "/app/src/pages/Teams.jsx?raw=",
          lineNumber: 136,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Teams.jsx?raw=",
        lineNumber: 132,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(
        Button,
        {
          onClick: () => setShowCreateDialog(true),
          className: "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700",
          children: [
            /* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4 mr-2" }, void 0, false, {
              fileName: "/app/src/pages/Teams.jsx?raw=",
              lineNumber: 142,
              columnNumber: 13
            }, this),
            "Create Team"
          ]
        },
        void 0,
        true,
        {
          fileName: "/app/src/pages/Teams.jsx?raw=",
          lineNumber: 138,
          columnNumber: 11
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/app/src/pages/Teams.jsx?raw=",
      lineNumber: 131,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "mb-6", children: /* @__PURE__ */ jsxDEV("div", { className: "relative", children: [
      /* @__PURE__ */ jsxDEV(Search, { className: "absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" }, void 0, false, {
        fileName: "/app/src/pages/Teams.jsx?raw=",
        lineNumber: 149,
        columnNumber: 13
      }, this),
      /* @__PURE__ */ jsxDEV(
        Input,
        {
          placeholder: "Search teams...",
          value: searchQuery,
          onChange: (e) => setSearchQuery(e.target.value),
          className: "pl-10"
        },
        void 0,
        false,
        {
          fileName: "/app/src/pages/Teams.jsx?raw=",
          lineNumber: 150,
          columnNumber: 13
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/app/src/pages/Teams.jsx?raw=",
      lineNumber: 148,
      columnNumber: 11
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Teams.jsx?raw=",
      lineNumber: 147,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(Tabs, { defaultValue: "all", className: "space-y-6", children: [
      /* @__PURE__ */ jsxDEV(TabsList, { className: "bg-white/80 backdrop-blur-sm", children: [
        /* @__PURE__ */ jsxDEV(TabsTrigger, { value: "all", className: "gap-2", children: [
          /* @__PURE__ */ jsxDEV(Users, { className: "w-4 h-4" }, void 0, false, {
            fileName: "/app/src/pages/Teams.jsx?raw=",
            lineNumber: 162,
            columnNumber: 15
          }, this),
          "All Teams (",
          allTeams.length,
          ")"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Teams.jsx?raw=",
          lineNumber: 161,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(TabsTrigger, { value: "my-teams", className: "gap-2", children: [
          /* @__PURE__ */ jsxDEV(Crown, { className: "w-4 h-4" }, void 0, false, {
            fileName: "/app/src/pages/Teams.jsx?raw=",
            lineNumber: 166,
            columnNumber: 15
          }, this),
          "My Teams (",
          myTeams.length,
          ")"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Teams.jsx?raw=",
          lineNumber: 165,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Teams.jsx?raw=",
        lineNumber: 160,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(TabsContent, { value: "all", className: "space-y-4", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: filteredTeams.map(
          (team) => /* @__PURE__ */ jsxDEV(
            TeamCard,
            {
              team,
              isMember: myMemberships.some((m) => m.team_id === team.id),
              onJoin: () => joinTeamMutation.mutate({ teamId: team.id, teamName: team.name }),
              onLeave: () => leaveTeamMutation.mutate(team.id),
              onView: () => setSelectedTeam(team),
              isLeader: team.leader_id === user?.id
            },
            team.id,
            false,
            {
              fileName: "/app/src/pages/Teams.jsx?raw=",
              lineNumber: 174,
              columnNumber: 15
            },
            this
          )
        ) }, void 0, false, {
          fileName: "/app/src/pages/Teams.jsx?raw=",
          lineNumber: 172,
          columnNumber: 13
        }, this),
        filteredTeams.length === 0 && /* @__PURE__ */ jsxDEV("div", { className: "text-center py-12", children: [
          /* @__PURE__ */ jsxDEV(Users, { className: "w-16 h-16 mx-auto text-gray-300 mb-4" }, void 0, false, {
            fileName: "/app/src/pages/Teams.jsx?raw=",
            lineNumber: 187,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "No teams found" }, void 0, false, {
            fileName: "/app/src/pages/Teams.jsx?raw=",
            lineNumber: 188,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Teams.jsx?raw=",
          lineNumber: 186,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Teams.jsx?raw=",
        lineNumber: 171,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(TabsContent, { value: "my-teams", className: "space-y-4", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6", children: myTeams.map(
          (team) => /* @__PURE__ */ jsxDEV(
            TeamCard,
            {
              team,
              isMember: true,
              onLeave: () => leaveTeamMutation.mutate(team.id),
              onView: () => setSelectedTeam(team),
              isLeader: team.leader_id === user?.id
            },
            team.id,
            false,
            {
              fileName: "/app/src/pages/Teams.jsx?raw=",
              lineNumber: 196,
              columnNumber: 15
            },
            this
          )
        ) }, void 0, false, {
          fileName: "/app/src/pages/Teams.jsx?raw=",
          lineNumber: 194,
          columnNumber: 13
        }, this),
        myTeams.length === 0 && /* @__PURE__ */ jsxDEV("div", { className: "text-center py-12", children: [
          /* @__PURE__ */ jsxDEV(Crown, { className: "w-16 h-16 mx-auto text-gray-300 mb-4" }, void 0, false, {
            fileName: "/app/src/pages/Teams.jsx?raw=",
            lineNumber: 208,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "You haven't joined any teams yet" }, void 0, false, {
            fileName: "/app/src/pages/Teams.jsx?raw=",
            lineNumber: 209,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV(
            Button,
            {
              onClick: () => setShowCreateDialog(true),
              variant: "outline",
              className: "mt-4",
              children: "Create Your First Team"
            },
            void 0,
            false,
            {
              fileName: "/app/src/pages/Teams.jsx?raw=",
              lineNumber: 210,
              columnNumber: 17
            },
            this
          )
        ] }, void 0, true, {
          fileName: "/app/src/pages/Teams.jsx?raw=",
          lineNumber: 207,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Teams.jsx?raw=",
        lineNumber: 193,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Teams.jsx?raw=",
      lineNumber: 159,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV(
      CreateTeamDialog,
      {
        open: showCreateDialog,
        onClose: () => setShowCreateDialog(false),
        user
      },
      void 0,
      false,
      {
        fileName: "/app/src/pages/Teams.jsx?raw=",
        lineNumber: 222,
        columnNumber: 9
      },
      this
    )
  ] }, void 0, true, {
    fileName: "/app/src/pages/Teams.jsx?raw=",
    lineNumber: 130,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/Teams.jsx?raw=",
    lineNumber: 129,
    columnNumber: 5
  }, this);
}