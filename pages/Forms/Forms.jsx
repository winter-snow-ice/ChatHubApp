function Forms() {
  _s();
  const [user, setUser] = useState(null);
  const [view, setView] = useState("list");
  const [selectedForm, setSelectedForm] = useState(null);
  const queryClient = useQueryClient();
  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => setUser(null));
  }, []);
  const { data: forms = [] } = useQuery({
    queryKey: ["forms"],
    queryFn: () => base44.entities.Form.list("-created_date"),
    initialData: []
  });
  const isAdmin = user?.role === "admin";
  const urlParams = new URLSearchParams(window.location.search);
  const forcedSlug = urlParams.get("slug");
  const [banAppealSeeded, setBanAppealSeeded] = useState(false);
  useEffect(() => {
    if (!banAppealSeeded) {
      const hasAppeal = forms.find((f) => f.slug === "ban-appeal");
      if (!hasAppeal) {
        base44.entities.Form.create({
          title: "Ban Appeal",
          description: "If you believe your ban was issued unfairly, please fill out this form.",
          slug: "ban-appeal",
          is_active: true,
          is_public: true,
          fields: [
            { id: "username", label: "Your Username", type: "text", required: true },
            { id: "ban_reason", label: "What reason were you given for the ban?", type: "textarea", required: true },
            { id: "appeal", label: "Why should your ban be lifted?", type: "textarea", required: true },
            { id: "acknowledgement", label: "I understand the community rules and will follow them", type: "checkbox", required: true }
          ]
        }).then(() => {
          setBanAppealSeeded(true);
          queryClient.invalidateQueries({ queryKey: ["forms"] });
        }).catch(() => setBanAppealSeeded(true));
      } else {
        setBanAppealSeeded(true);
      }
    }
  }, [forms, banAppealSeeded]);
  useEffect(() => {
    if (forcedSlug && forms.length > 0) {
      const form = forms.find((f) => f.slug === forcedSlug);
      if (form) {
        setSelectedForm(form);
        setView("fill");
      }
    }
  }, [forcedSlug, forms]);
  const handleOpenForm = (form) => {
    setSelectedForm(form);
    setView("fill");
  };
  const handleViewSubmissions = (form) => {
    setSelectedForm(form);
    setView("submissions");
  };
  if (view === "build") {
    return /* @__PURE__ */ jsxDEV(
      FormBuilder,
      {
        form: selectedForm,
        onBack: () => {
          setView("list");
          setSelectedForm(null);
        },
        onSaved: () => {
          queryClient.invalidateQueries({ queryKey: ["forms"] });
          setView("list");
          setSelectedForm(null);
        }
      },
      void 0,
      false,
      {
        fileName: "/app/src/pages/Forms.jsx?raw=",
        lineNumber: 105,
        columnNumber: 7
      },
      this
    );
  }
  if (view === "fill" && selectedForm) {
    return /* @__PURE__ */ jsxDEV(
      FormView,
      {
        form: selectedForm,
        user,
        onBack: () => {
          setView("list");
          setSelectedForm(null);
        },
        onSubmitted: () => setView("list")
      },
      void 0,
      false,
      {
        fileName: "/app/src/pages/Forms.jsx?raw=",
        lineNumber: 115,
        columnNumber: 7
      },
      this
    );
  }
  if (view === "submissions" && selectedForm) {
    return /* @__PURE__ */ jsxDEV(
      FormSubmissions,
      {
        form: selectedForm,
        onBack: () => {
          setView("list");
          setSelectedForm(null);
        }
      },
      void 0,
      false,
      {
        fileName: "/app/src/pages/Forms.jsx?raw=",
        lineNumber: 126,
        columnNumber: 7
      },
      this
    );
  }
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-6 bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50", children: /* @__PURE__ */ jsxDEV("div", { className: "max-w-4xl mx-auto", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between mb-8", children: [
      /* @__PURE__ */ jsxDEV("div", { children: [
        /* @__PURE__ */ jsxDEV("h1", { className: "text-3xl font-bold text-gray-900 flex items-center gap-2", children: [
          /* @__PURE__ */ jsxDEV(FileText, { className: "w-8 h-8 text-purple-500" }, void 0, false, {
            fileName: "/app/src/pages/Forms.jsx?raw=",
            lineNumber: 139,
            columnNumber: 15
          }, this),
          " Forms"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Forms.jsx?raw=",
          lineNumber: 138,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500 mt-1", children: "Fill out forms or manage community forms" }, void 0, false, {
          fileName: "/app/src/pages/Forms.jsx?raw=",
          lineNumber: 141,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Forms.jsx?raw=",
        lineNumber: 137,
        columnNumber: 11
      }, this),
      isAdmin && /* @__PURE__ */ jsxDEV(
        Button,
        {
          onClick: () => {
            setSelectedForm(null);
            setView("build");
          },
          className: "bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600",
          children: [
            /* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4 mr-2" }, void 0, false, {
              fileName: "/app/src/pages/Forms.jsx?raw=",
              lineNumber: 148,
              columnNumber: 15
            }, this),
            " New Form"
          ]
        },
        void 0,
        true,
        {
          fileName: "/app/src/pages/Forms.jsx?raw=",
          lineNumber: 144,
          columnNumber: 11
        },
        this
      )
    ] }, void 0, true, {
      fileName: "/app/src/pages/Forms.jsx?raw=",
      lineNumber: 136,
      columnNumber: 9
    }, this),
    /* @__PURE__ */ jsxDEV("div", { className: "grid gap-4", children: [
      forms.filter((f) => f.is_active && (f.is_public || isAdmin)).map(
        (form) => /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/80 backdrop-blur-sm border-purple-100 hover:shadow-lg transition-shadow", children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-5 flex items-center justify-between", children: [
          /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-4", children: [
            /* @__PURE__ */ jsxDEV("div", { className: "w-10 h-10 bg-gradient-to-r from-purple-400 to-pink-400 rounded-xl flex items-center justify-center", children: /* @__PURE__ */ jsxDEV(FileText, { className: "w-5 h-5 text-white" }, void 0, false, {
              fileName: "/app/src/pages/Forms.jsx?raw=",
              lineNumber: 159,
              columnNumber: 21
            }, this) }, void 0, false, {
              fileName: "/app/src/pages/Forms.jsx?raw=",
              lineNumber: 158,
              columnNumber: 19
            }, this),
            /* @__PURE__ */ jsxDEV("div", { children: [
              /* @__PURE__ */ jsxDEV("h3", { className: "font-semibold text-gray-900", children: form.title }, void 0, false, {
                fileName: "/app/src/pages/Forms.jsx?raw=",
                lineNumber: 162,
                columnNumber: 21
              }, this),
              form.description && /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-500", children: form.description }, void 0, false, {
                fileName: "/app/src/pages/Forms.jsx?raw=",
                lineNumber: 163,
                columnNumber: 42
              }, this),
              /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2 mt-1", children: [
                /* @__PURE__ */ jsxDEV(Badge, { variant: "outline", className: "text-xs", children: [
                  form.fields?.length || 0,
                  " fields"
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Forms.jsx?raw=",
                  lineNumber: 165,
                  columnNumber: 23
                }, this),
                form.slug && /* @__PURE__ */ jsxDEV(Badge, { className: "text-xs bg-blue-100 text-blue-700", children: form.slug }, void 0, false, {
                  fileName: "/app/src/pages/Forms.jsx?raw=",
                  lineNumber: 166,
                  columnNumber: 37
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Forms.jsx?raw=",
                lineNumber: 164,
                columnNumber: 21
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Forms.jsx?raw=",
              lineNumber: 161,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Forms.jsx?raw=",
            lineNumber: 157,
            columnNumber: 17
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "flex gap-2", children: [
            isAdmin && /* @__PURE__ */ jsxDEV(Fragment, { children: [
              /* @__PURE__ */ jsxDEV(Button, { size: "sm", variant: "outline", onClick: () => {
                setSelectedForm(form);
                setView("build");
              }, children: [
                /* @__PURE__ */ jsxDEV(Settings, { className: "w-3 h-3 mr-1" }, void 0, false, {
                  fileName: "/app/src/pages/Forms.jsx?raw=",
                  lineNumber: 174,
                  columnNumber: 25
                }, this),
                " Edit"
              ] }, void 0, true, {
                fileName: "/app/src/pages/Forms.jsx?raw=",
                lineNumber: 173,
                columnNumber: 23
              }, this),
              /* @__PURE__ */ jsxDEV(Button, { size: "sm", variant: "outline", onClick: () => handleViewSubmissions(form), children: [
                /* @__PURE__ */ jsxDEV(Eye, { className: "w-3 h-3 mr-1" }, void 0, false, {
                  fileName: "/app/src/pages/Forms.jsx?raw=",
                  lineNumber: 177,
                  columnNumber: 25
                }, this),
                " Responses"
              ] }, void 0, true, {
                fileName: "/app/src/pages/Forms.jsx?raw=",
                lineNumber: 176,
                columnNumber: 23
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Forms.jsx?raw=",
              lineNumber: 172,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(Button, { size: "sm", onClick: () => handleOpenForm(form), className: "bg-purple-500 hover:bg-purple-600 text-white", children: [
              /* @__PURE__ */ jsxDEV(Send, { className: "w-3 h-3 mr-1" }, void 0, false, {
                fileName: "/app/src/pages/Forms.jsx?raw=",
                lineNumber: 182,
                columnNumber: 21
              }, this),
              " Fill Out"
            ] }, void 0, true, {
              fileName: "/app/src/pages/Forms.jsx?raw=",
              lineNumber: 181,
              columnNumber: 19
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Forms.jsx?raw=",
            lineNumber: 170,
            columnNumber: 17
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Forms.jsx?raw=",
          lineNumber: 156,
          columnNumber: 15
        }, this) }, form.id, false, {
          fileName: "/app/src/pages/Forms.jsx?raw=",
          lineNumber: 155,
          columnNumber: 11
        }, this)
      ),
      forms.filter((f) => f.is_active).length === 0 && /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/80 p-12 text-center", children: [
        /* @__PURE__ */ jsxDEV(FileText, { className: "w-12 h-12 mx-auto mb-3 text-gray-300" }, void 0, false, {
          fileName: "/app/src/pages/Forms.jsx?raw=",
          lineNumber: 191,
          columnNumber: 15
        }, this),
        /* @__PURE__ */ jsxDEV("p", { className: "text-gray-500", children: "No forms available yet." }, void 0, false, {
          fileName: "/app/src/pages/Forms.jsx?raw=",
          lineNumber: 192,
          columnNumber: 15
        }, this),
        isAdmin && /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-400 mt-1", children: "Create one using the button above." }, void 0, false, {
          fileName: "/app/src/pages/Forms.jsx?raw=",
          lineNumber: 193,
          columnNumber: 27
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Forms.jsx?raw=",
        lineNumber: 190,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Forms.jsx?raw=",
      lineNumber: 153,
      columnNumber: 9
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/Forms.jsx?raw=",
    lineNumber: 135,
    columnNumber: 7
  }, this) }, void 0, false, {
    fileName: "/app/src/pages/Forms.jsx?raw=",
    lineNumber: 134,
    columnNumber: 5
  }, this);
}