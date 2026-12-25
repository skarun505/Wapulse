"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  Blocks,
  Bot,
  FileText,
  GitBranch,
  KeyRound,
  LayoutDashboard,
  Megaphone,
  MessageSquare,
  Plus,
  Radio,
  Search,
  Settings,
  Smartphone,
  Users,
  Workflow,
  Zap,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

interface CommandItem {
  id: string;
  label: string;
  group: "Navigate" | "Quick Actions" | "Settings";
  href: string;
  icon: typeof LayoutDashboard;
  keywords?: string;
}

const COMMAND_ITEMS: CommandItem[] = [
  { id: "nav-dashboard", label: "Dashboard", group: "Navigate", href: "/dashboard", icon: LayoutDashboard, keywords: "home overview analytics" },
  { id: "nav-inbox", label: "Team Inbox", group: "Navigate", href: "/inbox", icon: MessageSquare, keywords: "chat messages whatsapp conversations" },
  { id: "nav-contacts", label: "Contacts", group: "Navigate", href: "/contacts", icon: Users, keywords: "leads customers segments" },
  { id: "nav-pipelines", label: "Sales Pipelines", group: "Navigate", href: "/pipelines", icon: GitBranch, keywords: "deals kanban crm" },
  { id: "nav-broadcasts", label: "Campaigns & Broadcasts", group: "Navigate", href: "/broadcasts", icon: Radio, keywords: "bulk marketing campaigns" },
  { id: "nav-automations", label: "Automations", group: "Navigate", href: "/automations", icon: Zap, keywords: "triggers rules workflows" },
  { id: "nav-flows", label: "Flow Builder", group: "Navigate", href: "/flows", icon: Workflow, keywords: "chatbot bot builder" },
  { id: "nav-agents", label: "AI Agents", group: "Navigate", href: "/agents", icon: Bot, keywords: "ai assistant knowledge base" },
  { id: "nav-ads", label: "Click-to-WhatsApp Ads", group: "Navigate", href: "/ads", icon: Megaphone, keywords: "ctwa meta ads attribution" },
  { id: "nav-integrations", label: "Integrations Hub", group: "Navigate", href: "/integrations", icon: Blocks, keywords: "shopify woocommerce razorpay stripe sheets" },
  { id: "nav-notifications", label: "Notifications", group: "Navigate", href: "/notifications", icon: Bell, keywords: "alerts activity" },
  { id: "act-broadcast", label: "Create New Campaign", group: "Quick Actions", href: "/broadcasts/new", icon: Plus, keywords: "new broadcast send" },
  { id: "act-automation", label: "Create New Automation", group: "Quick Actions", href: "/automations/new", icon: Plus, keywords: "new trigger rule" },
  { id: "set-whatsapp", label: "WhatsApp API Configuration", group: "Settings", href: "/settings?tab=whatsapp", icon: Smartphone, keywords: "meta token phone waba webhook" },
  { id: "set-templates", label: "Message Templates", group: "Settings", href: "/settings?tab=templates", icon: FileText, keywords: "meta templates" },
  { id: "set-apikeys", label: "API Keys & Webhooks", group: "Settings", href: "/settings?tab=api-keys", icon: KeyRound, keywords: "rest api" },
  { id: "set-general", label: "Workspace Settings", group: "Settings", href: "/settings", icon: Settings, keywords: "profile team appearance" },
];

export function CommandPalette() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const router = useRouter();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COMMAND_ITEMS;
    return COMMAND_ITEMS.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.keywords?.toLowerCase().includes(q),
    );
  }, [query]);

  const handleSelect = (href: string) => {
    setOpen(false);
    setQuery("");
    router.push(href);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (filtered.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setSelectedIndex((i) => (i + 1) % filtered.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setSelectedIndex((i) => (i - 1 + filtered.length) % filtered.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[selectedIndex];
      if (target) handleSelect(target.href);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setSelectedIndex(0);
          setOpen(true);
        }}
        className="hidden h-9 w-56 items-center justify-between gap-2 rounded-lg border border-border bg-muted/50 px-3 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:flex lg:w-64"
      >
        <span className="flex items-center gap-2 truncate">
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">Search WaPulse...</span>
        </span>
        <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          Ctrl K
        </kbd>
      </button>

      <button
        type="button"
        onClick={() => {
          setSelectedIndex(0);
          setOpen(true);
        }}
        aria-label="Search WaPulse"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground sm:hidden"
      >
        <Search className="h-4 w-4" />
      </button>

      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next);
          if (!next) setQuery("");
        }}
      >
        <DialogContent className="overflow-hidden p-0 sm:max-w-lg">
          <DialogTitle className="sr-only">Command Palette</DialogTitle>
          <div className="flex items-center border-b border-border px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 text-muted-foreground" />
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setSelectedIndex(0);
              }}
              onKeyDown={handleKeyDown}
              placeholder="Jump to inbox, campaigns, flows, settings..."
              className="h-11 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
          </div>
          <div className="max-h-80 overflow-y-auto p-2">
            {filtered.length === 0 ? (
              <p className="py-8 text-center text-sm text-muted-foreground">
                No matching pages or actions.
              </p>
            ) : (
              <ul className="flex flex-col gap-0.5">
                {filtered.map((item, idx) => {
                  const Icon = item.icon;
                  const active = idx === selectedIndex;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item.href)}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={cn(
                          "flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors",
                          active
                            ? "bg-primary/10 text-primary"
                            : "text-foreground hover:bg-muted",
                        )}
                      >
                        <span className="flex items-center gap-2.5">
                          <Icon className="h-4 w-4 shrink-0" />
                          <span className="font-medium">{item.label}</span>
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {item.group}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
