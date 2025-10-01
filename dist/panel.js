// src/panel.tsx
import { useEffect, useMemo, useState } from "react";
import { useRozeniteDevToolsClient } from "@rozenite/plugin-bridge";
import { jsx, jsxs } from "react/jsx-runtime";
function CactusPanel() {
  const client = useRozeniteDevToolsClient();
  const [events, setEvents] = useState([]);
  useEffect(() => {
    const sub = client.subscribe("cactus-plugin:event", (evt) => {
      setEvents((prev) => [...prev, evt]);
    });
    return () => sub.unsubscribe();
  }, [client]);
  const sessions = useMemo(() => {
    const m = /* @__PURE__ */ new Map();
    for (const e of events) {
      const id = e.requestId ?? "unknown";
      if (!m.has(id)) m.set(id, []);
      m.get(id).push(e);
    }
    return Array.from(m.entries());
  }, [events]);
  return /* @__PURE__ */ jsxs("div", { style: { padding: 12 }, children: [
    /* @__PURE__ */ jsx("h2", { children: "Cactus / RAG Inspector" }),
    sessions.map(([rid, evts]) => /* @__PURE__ */ jsxs("div", { style: { border: "1px solid #ddd", margin: "8px 0", borderRadius: 8 }, children: [
      /* @__PURE__ */ jsxs("div", { style: { padding: 8, background: "#fafafa" }, children: [
        /* @__PURE__ */ jsx("strong", { children: "Request" }),
        " ",
        rid
      ] }),
      /* @__PURE__ */ jsx("div", { style: { padding: 8 }, children: evts.map((e, i) => /* @__PURE__ */ jsx(EventRow, { e }, i)) })
    ] }, rid))
  ] });
}
function EventRow({ e }) {
  switch (e.kind) {
    case "llm:start":
      return /* @__PURE__ */ jsxs("div", { children: [
        "\u{1F7E2} LLM start \u2014 ",
        /* @__PURE__ */ jsx("code", { children: e.model })
      ] });
    case "llm:chunk":
      return /* @__PURE__ */ jsx("pre", { style: { whiteSpace: "pre-wrap" }, children: e.delta });
    case "llm:end":
      return /* @__PURE__ */ jsxs("div", { children: [
        "\u2705 LLM end \u2014 ",
        e.latencyMs,
        " ms"
      ] });
    case "rag:retrieve":
      return /* @__PURE__ */ jsxs("div", { children: [
        "\u{1F4DA} Retrieved ",
        e.k,
        " docs in ",
        e.latencyMs.toFixed(0),
        " ms",
        /* @__PURE__ */ jsx("ul", { children: e.sources.slice(0, 5).map((s) => /* @__PURE__ */ jsxs("li", { children: [
          /* @__PURE__ */ jsx("code", { children: s.score?.toFixed(3) }),
          " \u2014 ",
          s.title ?? s.id
        ] }, s.id)) })
      ] });
    case "llm:error":
      return /* @__PURE__ */ jsxs("div", { children: [
        "\u274C ",
        e.message
      ] });
  }
}
export {
  CactusPanel as default
};
