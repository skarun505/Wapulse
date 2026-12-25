"use client";

import { useCallback, useEffect, useState } from "react";
import { RotateCcw, Send, Smartphone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { BuilderState } from "./flow-editor-state";

interface SimMessage {
  id: string;
  sender: "bot" | "user" | "system";
  text: string;
  buttons?: Array<{ reply_id: string; title: string; next_node_key: string }>;
  listRows?: Array<{ reply_id: string; title: string; description?: string; next_node_key: string }>;
}

function interpolateVars(text: string, vars: Record<string, string>): string {
  return text.replace(/\{\{\s*vars\.([a-zA-Z0-9_]+)\s*\}\}/g, (_m, key) => vars[key] ?? `{{vars.${key}}}`);
}

interface FlowSimulatorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  nodes: BuilderState["nodes"];
  flowName: string;
}

export function FlowSimulator({
  open,
  onOpenChange,
  nodes,
  flowName,
}: FlowSimulatorProps) {
  const [messages, setMessages] = useState<SimMessage[]>([]);
  const [waitingInputNodeKey, setWaitingInputNodeKey] = useState<string | null>(null);
  const [waitingVarKey, setWaitingVarKey] = useState<string | null>(null);
  const [waitingNextKey, setWaitingNextKey] = useState<string | null>(null);
  const [inputText, setInputText] = useState("");
  const [vars, setVars] = useState<Record<string, string>>({});

  const stepFromNode = useCallback(
    (
      startKey: string,
      currentVars: Record<string, string>,
      initialMessages: SimMessage[],
    ) => {
      const nodeMap = new Map(nodes.map((n) => [n.node_key, n]));
      const out = [...initialMessages];
      let cursorKey: string | undefined = startKey;
      let steps = 0;

      while (cursorKey && steps < 25) {
        steps++;
        const node = nodeMap.get(cursorKey);
        if (!node) {
          out.push({
            id: crypto.randomUUID(),
            sender: "system",
            text: `Node "${cursorKey}" not found.`,
          });
          break;
        }

        const cfg = node.config as unknown as Record<string, unknown>;

        if (node.node_type === "start") {
          cursorKey = cfg.next_node_key as string | undefined;
          continue;
        }

        if (node.node_type === "send_message") {
          out.push({
            id: crypto.randomUUID(),
            sender: "bot",
            text: interpolateVars(String(cfg.text ?? ""), currentVars),
          });
          cursorKey = cfg.next_node_key as string | undefined;
          continue;
        }

        if (node.node_type === "send_media") {
          const mediaType = String(cfg.media_type ?? "media");
          const caption = cfg.caption ? `\n${interpolateVars(String(cfg.caption), currentVars)}` : "";
          out.push({
            id: crypto.randomUUID(),
            sender: "bot",
            text: `[${mediaType.toUpperCase()} attachment]${caption}`,
          });
          cursorKey = cfg.next_node_key as string | undefined;
          continue;
        }

        if (node.node_type === "send_buttons") {
          const buttons = (cfg.buttons as SimMessage["buttons"]) ?? [];
          out.push({
            id: crypto.randomUUID(),
            sender: "bot",
            text: interpolateVars(String(cfg.text ?? ""), currentVars),
            buttons,
          });
          setWaitingInputNodeKey(node.node_key);
          setWaitingVarKey(null);
          setWaitingNextKey(null);
          setMessages(out);
          return;
        }

        if (node.node_type === "send_list") {
          const sections = (cfg.sections as Array<{ rows: NonNullable<SimMessage["listRows"]> }>) ?? [];
          const rows = sections.flatMap((s) => s.rows ?? []);
          out.push({
            id: crypto.randomUUID(),
            sender: "bot",
            text: interpolateVars(String(cfg.text ?? ""), currentVars),
            listRows: rows,
          });
          setWaitingInputNodeKey(node.node_key);
          setWaitingVarKey(null);
          setWaitingNextKey(null);
          setMessages(out);
          return;
        }

        if (node.node_type === "collect_input") {
          out.push({
            id: crypto.randomUUID(),
            sender: "bot",
            text: interpolateVars(String(cfg.prompt_text ?? ""), currentVars),
          });
          setWaitingInputNodeKey(node.node_key);
          setWaitingVarKey(String(cfg.var_key ?? "input"));
          setWaitingNextKey(String(cfg.next_node_key ?? ""));
          setMessages(out);
          return;
        }

        if (node.node_type === "handoff") {
          out.push({
            id: crypto.randomUUID(),
            sender: "system",
            text: `Handed off to human agent${cfg.note ? `: ${interpolateVars(String(cfg.note), currentVars)}` : "."}`,
          });
          break;
        }

        if (node.node_type === "condition") {
          cursorKey = (cfg.default_next_node_key as string | undefined) ?? undefined;
          out.push({
            id: crypto.randomUUID(),
            sender: "system",
            text: "Evaluated condition branch (default path in simulator).",
          });
          continue;
        }

        out.push({
          id: crypto.randomUUID(),
          sender: "system",
          text: `Executed step: ${node.node_type}`,
        });
        cursorKey = cfg.next_node_key as string | undefined;
      }

      setWaitingInputNodeKey(null);
      setWaitingVarKey(null);
      setWaitingNextKey(null);
      setMessages(out);
    },
    [nodes],
  );

  const resetSimulation = useCallback(() => {
    const startNode = nodes.find((n) => n.node_type === "start");
    if (!startNode) {
      setMessages([
        {
          id: crypto.randomUUID(),
          sender: "system",
          text: "Add a Start node to simulate this flow.",
        },
      ]);
      return;
    }
    setVars({});
    setInputText("");
    stepFromNode(startNode.node_key, {}, [
      {
        id: crypto.randomUUID(),
        sender: "system",
        text: "Simulation started",
      },
    ]);
  }, [nodes, stepFromNode]);

  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      resetSimulation();
    }
  }, [open, resetSimulation]);

  const handleOptionTap = (label: string, nextNodeKey: string) => {
    const nextMsgs: SimMessage[] = [
      ...messages,
      { id: crypto.randomUUID(), sender: "user", text: label },
    ];
    stepFromNode(nextNodeKey, vars, nextMsgs);
  };

  const handleSendInput = () => {
    const trimmed = inputText.trim();
    if (!trimmed || !waitingNextKey) return;
    const nextVars = waitingVarKey ? { ...vars, [waitingVarKey]: trimmed } : vars;
    setVars(nextVars);
    setInputText("");
    const nextMsgs: SimMessage[] = [
      ...messages,
      { id: crypto.randomUUID(), sender: "user", text: trimmed },
    ];
    stepFromNode(waitingNextKey, nextVars, nextMsgs);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="flex w-full flex-col p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border px-4 py-3">
          <div className="flex items-center justify-between pr-6">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Smartphone className="h-4 w-4" />
              </div>
              <div>
                <SheetTitle className="text-sm font-semibold">
                  Flow Simulator
                </SheetTitle>
                <SheetDescription className="text-xs">
                  {flowName || "Untitled Flow"}
                </SheetDescription>
              </div>
            </div>
            <Button variant="outline" size="sm" onClick={resetSimulation}>
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Restart
            </Button>
          </div>
        </SheetHeader>

        <div className="flex-1 space-y-3 overflow-y-auto bg-muted/30 p-4">
          {messages.map((msg) => {
            if (msg.sender === "system") {
              return (
                <div key={msg.id} className="flex justify-center">
                  <span className="rounded-full bg-muted px-3 py-1 text-[11px] font-medium text-muted-foreground">
                    {msg.text}
                  </span>
                </div>
              );
            }

            const isBot = msg.sender === "bot";
            return (
              <div
                key={msg.id}
                className={cn("flex flex-col gap-1.5", isBot ? "items-start" : "items-end")}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-2xl px-3.5 py-2 text-sm whitespace-pre-wrap shadow-xs",
                    isBot
                      ? "rounded-tl-sm border border-border bg-card text-foreground"
                      : "rounded-tr-sm bg-primary text-primary-foreground",
                  )}
                >
                  {msg.text}
                </div>
                {isBot && msg.buttons && msg.buttons.length > 0 && (
                  <div className="flex max-w-[85%] flex-wrap gap-1.5">
                    {msg.buttons.map((b) => (
                      <button
                        key={b.reply_id}
                        type="button"
                        onClick={() => handleOptionTap(b.title, b.next_node_key)}
                        className="rounded-lg border border-primary/40 bg-card px-3 py-1.5 text-xs font-medium text-primary transition-colors hover:bg-primary/10"
                      >
                        {b.title}
                      </button>
                    ))}
                  </div>
                )}
                {isBot && msg.listRows && msg.listRows.length > 0 && (
                  <div className="flex w-full max-w-[85%] flex-col divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
                    {msg.listRows.map((row) => (
                      <button
                        key={row.reply_id}
                        type="button"
                        onClick={() => handleOptionTap(row.title, row.next_node_key)}
                        className="px-3 py-2 text-left transition-colors hover:bg-muted"
                      >
                        <p className="text-xs font-medium text-primary">{row.title}</p>
                        {row.description && (
                          <p className="text-[11px] text-muted-foreground">{row.description}</p>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="border-t border-border bg-card p-3">
          <div className="flex items-center gap-2">
            <Input
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleSendInput();
              }}
              placeholder={
                waitingInputNodeKey && waitingNextKey
                  ? "Type a simulated customer reply..."
                  : "Tap a button or Restart to simulate..."
              }
              disabled={!waitingInputNodeKey || !waitingNextKey}
            />
            <Button
              size="icon"
              onClick={handleSendInput}
              disabled={!waitingInputNodeKey || !waitingNextKey || !inputText.trim()}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
