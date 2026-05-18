function Links() {
  _s();
  const [user, setUser] = useState(null);
  const [links, setLinks] = useState(DEFAULT_LINKS);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingLink, setEditingLink] = useState(null);
  const [form, setForm] = useState({ name: "", url: "", description: "", category: "Other", icon: "🔗" });
  useEffect(() => {
    base44.auth.me().then(setUser).catch(() => {
    });
    base44.entities.PageContent.filter({ page_key: "custom_links" }).then((res) => {
      if (res && res.length > 0) {
        try {
          const saved = JSON.parse(res[0].content);
          if (Array.isArray(saved)) setLinks([...DEFAULT_LINKS, ...saved]);
        } catch (e) {
        }
      }
    }).catch(() => {
    });
  }, []);
  const isAdmin = user?.role === "admin";
  const customLinks = links.filter((l) => !DEFAULT_LINKS.find((d) => d.id === l.id));
  const ensureUrl = (url) => {
    if (!url) return "#";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return "https://" + url;
  };
  const saveCustomLinks = async (newCustomLinks) => {
    const existing = await base44.entities.PageContent.filter({ page_key: "custom_links" });
    if (existing && existing.length > 0) {
      await base44.entities.PageContent.update(existing[0].id, { content: JSON.stringify(newCustomLinks) });
    } else {
      await base44.entities.PageContent.create({ page_key: "custom_links", title: "Custom Links", content: JSON.stringify(newCustomLinks) });
    }
  };
  const handleSave = async () => {
    let newCustomLinks;
    if (editingLink) {
      newCustomLinks = customLinks.map((l) => l.id === editingLink.id ? { ...form, id: editingLink.id } : l);
    } else {
      newCustomLinks = [...customLinks, { ...form, id: Date.now().toString() }];
    }
    await saveCustomLinks(newCustomLinks);
    setLinks([...DEFAULT_LINKS, ...newCustomLinks]);
    setDialogOpen(false);
    setEditingLink(null);
    setForm({ name: "", url: "", description: "", category: "Other", icon: "🔗" });
  };
  const handleDelete = async (id) => {
    const newCustomLinks = customLinks.filter((l) => l.id !== id);
    await saveCustomLinks(newCustomLinks);
    setLinks([...DEFAULT_LINKS, ...newCustomLinks]);
  };
  const openEdit = (link) => {
    setEditingLink(link);
    setForm({ name: link.name, url: link.url, description: link.description, category: link.category, icon: link.icon });
    setDialogOpen(true);
  };
  const categories = [...new Set(links.map((l) => l.category))];
  return /* @__PURE__ */ jsxDEV("div", { className: "min-h-screen p-4 md:p-8 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50", children: [
    /* @__PURE__ */ jsxDEV("div", { className: "max-w-4xl mx-auto", children: [
      /* @__PURE__ */ jsxDEV("div", { className: "flex items-center justify-between mb-8", children: [
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV("h1", { className: "text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent mb-2", children: "Useful Links" }, void 0, false, {
            fileName: "/app/src/pages/Links.jsx?raw=",
            lineNumber: 118,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("p", { className: "text-gray-600", children: "Curated resources and websites for the community" }, void 0, false, {
            fileName: "/app/src/pages/Links.jsx?raw=",
            lineNumber: 121,
            columnNumber: 13
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Links.jsx?raw=",
          lineNumber: 117,
          columnNumber: 11
        }, this),
        isAdmin && /* @__PURE__ */ jsxDEV(Button, { onClick: () => {
          setEditingLink(null);
          setForm({ name: "", url: "", description: "", category: "Other", icon: "🔗" });
          setDialogOpen(true);
        }, className: "bg-indigo-600 hover:bg-indigo-700", children: [
          /* @__PURE__ */ jsxDEV(Plus, { className: "w-4 h-4 mr-2" }, void 0, false, {
            fileName: "/app/src/pages/Links.jsx?raw=",
            lineNumber: 125,
            columnNumber: 15
          }, this),
          "Add Link"
        ] }, void 0, true, {
          fileName: "/app/src/pages/Links.jsx?raw=",
          lineNumber: 124,
          columnNumber: 11
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Links.jsx?raw=",
        lineNumber: 116,
        columnNumber: 9
      }, this),
      categories.map(
        (cat) => /* @__PURE__ */ jsxDEV("div", { className: "mb-8", children: [
          /* @__PURE__ */ jsxDEV("h2", { className: "text-lg font-bold text-gray-800 mb-3 flex items-center gap-2", children: [
            /* @__PURE__ */ jsxDEV(Globe, { className: "w-5 h-5 text-indigo-500" }, void 0, false, {
              fileName: "/app/src/pages/Links.jsx?raw=",
              lineNumber: 134,
              columnNumber: 15
            }, this),
            cat
          ] }, void 0, true, {
            fileName: "/app/src/pages/Links.jsx?raw=",
            lineNumber: 133,
            columnNumber: 13
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "grid md:grid-cols-2 gap-4", children: links.filter((l) => l.category === cat).map(
            (link) => /* @__PURE__ */ jsxDEV(Card, { className: "bg-white/80 backdrop-blur-sm hover:shadow-lg transition-all duration-200 group", children: /* @__PURE__ */ jsxDEV(CardContent, { className: "p-5", children: /* @__PURE__ */ jsxDEV("div", { className: "flex items-start gap-4", children: [
              /* @__PURE__ */ jsxDEV("div", { className: "text-3xl flex-shrink-0", children: link.icon }, void 0, false, {
                fileName: "/app/src/pages/Links.jsx?raw=",
                lineNumber: 142,
                columnNumber: 23
              }, this),
              /* @__PURE__ */ jsxDEV("div", { className: "flex-1 min-w-0", children: [
                /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2 mb-1", children: [
                  /* @__PURE__ */ jsxDEV("h3", { className: "font-bold text-gray-900", children: link.name }, void 0, false, {
                    fileName: "/app/src/pages/Links.jsx?raw=",
                    lineNumber: 145,
                    columnNumber: 27
                  }, this),
                  /* @__PURE__ */ jsxDEV(Badge, { className: CATEGORY_COLORS[link.category] || CATEGORY_COLORS.Other, children: link.category }, void 0, false, {
                    fileName: "/app/src/pages/Links.jsx?raw=",
                    lineNumber: 146,
                    columnNumber: 27
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Links.jsx?raw=",
                  lineNumber: 144,
                  columnNumber: 25
                }, this),
                /* @__PURE__ */ jsxDEV("p", { className: "text-sm text-gray-600 mb-3", children: link.description }, void 0, false, {
                  fileName: "/app/src/pages/Links.jsx?raw=",
                  lineNumber: 148,
                  columnNumber: 25
                }, this),
                /* @__PURE__ */ jsxDEV("div", { className: "flex items-center gap-2", children: [
                  /* @__PURE__ */ jsxDEV("a", { href: ensureUrl(link.url), target: "_blank", rel: "noopener noreferrer", children: /* @__PURE__ */ jsxDEV(Button, { size: "sm", className: "bg-indigo-600 hover:bg-indigo-700 text-white", children: [
                    /* @__PURE__ */ jsxDEV(ExternalLink, { className: "w-3 h-3 mr-1" }, void 0, false, {
                      fileName: "/app/src/pages/Links.jsx?raw=",
                      lineNumber: 152,
                      columnNumber: 31
                    }, this),
                    "Visit"
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Links.jsx?raw=",
                    lineNumber: 151,
                    columnNumber: 29
                  }, this) }, void 0, false, {
                    fileName: "/app/src/pages/Links.jsx?raw=",
                    lineNumber: 150,
                    columnNumber: 27
                  }, this),
                  isAdmin && !DEFAULT_LINKS.find((d) => d.id === link.id) && /* @__PURE__ */ jsxDEV(Fragment, { children: [
                    /* @__PURE__ */ jsxDEV(Button, { size: "sm", variant: "outline", onClick: () => openEdit(link), children: /* @__PURE__ */ jsxDEV(Edit, { className: "w-3 h-3" }, void 0, false, {
                      fileName: "/app/src/pages/Links.jsx?raw=",
                      lineNumber: 159,
                      columnNumber: 33
                    }, this) }, void 0, false, {
                      fileName: "/app/src/pages/Links.jsx?raw=",
                      lineNumber: 158,
                      columnNumber: 31
                    }, this),
                    /* @__PURE__ */ jsxDEV(Button, { size: "sm", variant: "outline", className: "text-red-600 hover:bg-red-50", onClick: () => handleDelete(link.id), children: /* @__PURE__ */ jsxDEV(Trash2, { className: "w-3 h-3" }, void 0, false, {
                      fileName: "/app/src/pages/Links.jsx?raw=",
                      lineNumber: 162,
                      columnNumber: 33
                    }, this) }, void 0, false, {
                      fileName: "/app/src/pages/Links.jsx?raw=",
                      lineNumber: 161,
                      columnNumber: 31
                    }, this)
                  ] }, void 0, true, {
                    fileName: "/app/src/pages/Links.jsx?raw=",
                    lineNumber: 157,
                    columnNumber: 23
                  }, this)
                ] }, void 0, true, {
                  fileName: "/app/src/pages/Links.jsx?raw=",
                  lineNumber: 149,
                  columnNumber: 25
                }, this)
              ] }, void 0, true, {
                fileName: "/app/src/pages/Links.jsx?raw=",
                lineNumber: 143,
                columnNumber: 23
              }, this)
            ] }, void 0, true, {
              fileName: "/app/src/pages/Links.jsx?raw=",
              lineNumber: 141,
              columnNumber: 21
            }, this) }, void 0, false, {
              fileName: "/app/src/pages/Links.jsx?raw=",
              lineNumber: 140,
              columnNumber: 19
            }, this) }, link.id, false, {
              fileName: "/app/src/pages/Links.jsx?raw=",
              lineNumber: 139,
              columnNumber: 13
            }, this)
          ) }, void 0, false, {
            fileName: "/app/src/pages/Links.jsx?raw=",
            lineNumber: 137,
            columnNumber: 13
          }, this)
        ] }, cat, true, {
          fileName: "/app/src/pages/Links.jsx?raw=",
          lineNumber: 132,
          columnNumber: 9
        }, this)
      )
    ] }, void 0, true, {
      fileName: "/app/src/pages/Links.jsx?raw=",
      lineNumber: 115,
      columnNumber: 7
    }, this),
    /* @__PURE__ */ jsxDEV(Dialog, { open: dialogOpen, onOpenChange: setDialogOpen, children: /* @__PURE__ */ jsxDEV(DialogContent, { children: [
      /* @__PURE__ */ jsxDEV(DialogHeader, { children: /* @__PURE__ */ jsxDEV(DialogTitle, { children: editingLink ? "Edit Link" : "Add New Link" }, void 0, false, {
        fileName: "/app/src/pages/Links.jsx?raw=",
        lineNumber: 180,
        columnNumber: 13
      }, this) }, void 0, false, {
        fileName: "/app/src/pages/Links.jsx?raw=",
        lineNumber: 179,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV("div", { className: "space-y-3 py-2", children: [
        /* @__PURE__ */ jsxDEV("div", { className: "grid grid-cols-4 gap-2", children: [
          /* @__PURE__ */ jsxDEV("div", { children: [
            /* @__PURE__ */ jsxDEV(Label, { children: "Icon" }, void 0, false, {
              fileName: "/app/src/pages/Links.jsx?raw=",
              lineNumber: 185,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(Input, { value: form.icon, onChange: (e) => setForm({ ...form, icon: e.target.value }), placeholder: "🔗" }, void 0, false, {
              fileName: "/app/src/pages/Links.jsx?raw=",
              lineNumber: 186,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Links.jsx?raw=",
            lineNumber: 184,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV("div", { className: "col-span-3", children: [
            /* @__PURE__ */ jsxDEV(Label, { children: "Name" }, void 0, false, {
              fileName: "/app/src/pages/Links.jsx?raw=",
              lineNumber: 189,
              columnNumber: 17
            }, this),
            /* @__PURE__ */ jsxDEV(Input, { value: form.name, onChange: (e) => setForm({ ...form, name: e.target.value }), placeholder: "Website name" }, void 0, false, {
              fileName: "/app/src/pages/Links.jsx?raw=",
              lineNumber: 190,
              columnNumber: 17
            }, this)
          ] }, void 0, true, {
            fileName: "/app/src/pages/Links.jsx?raw=",
            lineNumber: 188,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Links.jsx?raw=",
          lineNumber: 183,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "URL" }, void 0, false, {
            fileName: "/app/src/pages/Links.jsx?raw=",
            lineNumber: 194,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(Input, { value: form.url, onChange: (e) => setForm({ ...form, url: e.target.value }), placeholder: "https://..." }, void 0, false, {
            fileName: "/app/src/pages/Links.jsx?raw=",
            lineNumber: 195,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Links.jsx?raw=",
          lineNumber: 193,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Description" }, void 0, false, {
            fileName: "/app/src/pages/Links.jsx?raw=",
            lineNumber: 198,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(Textarea, { value: form.description, onChange: (e) => setForm({ ...form, description: e.target.value }), placeholder: "Short description...", rows: 2 }, void 0, false, {
            fileName: "/app/src/pages/Links.jsx?raw=",
            lineNumber: 199,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Links.jsx?raw=",
          lineNumber: 197,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV("div", { children: [
          /* @__PURE__ */ jsxDEV(Label, { children: "Category" }, void 0, false, {
            fileName: "/app/src/pages/Links.jsx?raw=",
            lineNumber: 202,
            columnNumber: 15
          }, this),
          /* @__PURE__ */ jsxDEV(Input, { value: form.category, onChange: (e) => setForm({ ...form, category: e.target.value }), placeholder: "Chess, Training, Community..." }, void 0, false, {
            fileName: "/app/src/pages/Links.jsx?raw=",
            lineNumber: 203,
            columnNumber: 15
          }, this)
        ] }, void 0, true, {
          fileName: "/app/src/pages/Links.jsx?raw=",
          lineNumber: 201,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Links.jsx?raw=",
        lineNumber: 182,
        columnNumber: 11
      }, this),
      /* @__PURE__ */ jsxDEV(DialogFooter, { children: [
        /* @__PURE__ */ jsxDEV(Button, { variant: "outline", onClick: () => setDialogOpen(false), children: "Cancel" }, void 0, false, {
          fileName: "/app/src/pages/Links.jsx?raw=",
          lineNumber: 207,
          columnNumber: 13
        }, this),
        /* @__PURE__ */ jsxDEV(Button, { onClick: handleSave, className: "bg-indigo-600 hover:bg-indigo-700", children: "Save" }, void 0, false, {
          fileName: "/app/src/pages/Links.jsx?raw=",
          lineNumber: 208,
          columnNumber: 13
        }, this)
      ] }, void 0, true, {
        fileName: "/app/src/pages/Links.jsx?raw=",
        lineNumber: 206,
        columnNumber: 11
      }, this)
    ] }, void 0, true, {
      fileName: "/app/src/pages/Links.jsx?raw=",
      lineNumber: 178,
      columnNumber: 9
    }, this) }, void 0, false, {
      fileName: "/app/src/pages/Links.jsx?raw=",
      lineNumber: 177,
      columnNumber: 7
    }, this)
  ] }, void 0, true, {
    fileName: "/app/src/pages/Links.jsx?raw=",
    lineNumber: 114,
    columnNumber: 5
  }, this);
}