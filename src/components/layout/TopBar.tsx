import { Link, useNavigate } from "@tanstack/react-router";
import { Bell, CircleAlert, CircleCheck, Info, Search, Settings, UserRound } from "lucide-react";
import { useEffect, useState } from "react";
import { LogoMark } from "@/components/common/Logo";
import { Button } from "@/components/ui/button";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { useSession } from "@/context/SessionContext";
import { cn } from "@/lib/utils";
import type { SessionStatus } from "@/types";
import { formatDateTime } from "@/utils/format";
import { NAV_GROUPS } from "./nav";

const STATUS: Record<SessionStatus, { label: string; dot: string }> = {
  idle: { label: "No analysis running", dot: "bg-muted-foreground/50" },
  ready: { label: "Files ready to analyse", dot: "bg-info" },
  analysing: { label: "Analysis in progress", dot: "bg-gold animate-pulse" },
  complete: { label: "Analysis complete", dot: "bg-success" },
  error: { label: "Analysis needs attention", dot: "bg-destructive" },
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "U";
}

export function TopBar() {
  const { status, notifications, markNotificationsRead, settings, items } = useSession();
  const [searchOpen, setSearchOpen] = useState(false);
  const navigate = useNavigate();
  const unread = notifications.filter((n) => !n.read).length;
  const s = STATUS[status];

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((o) => !o);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-card/95 px-3 backdrop-blur-sm sm:gap-3 sm:px-4">
      <SidebarTrigger aria-label="Toggle sidebar" />
      <Link to="/" className="flex items-center gap-2 md:hidden">
        <LogoMark className="size-7" />
        <span className="text-sm font-semibold">
          Disaster<span className="text-info">AI</span>
        </span>
      </Link>

      <button
        type="button"
        onClick={() => setSearchOpen(true)}
        className="ml-1 hidden h-9 w-full max-w-sm items-center gap-2 rounded-md border bg-background px-3 text-sm text-muted-foreground transition-colors hover:border-ring/60 md:flex"
      >
        <Search className="size-4" />
        <span className="flex-1 text-left">Search modules and files…</span>
        <kbd className="rounded border bg-muted px-1.5 font-mono text-[10px]">Ctrl K</kbd>
      </button>

      <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Search" onClick={() => setSearchOpen(true)}>
          <Search />
        </Button>
        <Link
          to="/upload"
          className="hidden items-center gap-2 rounded-full border bg-background px-3 py-1.5 text-xs font-medium transition-colors hover:border-ring/60 sm:flex"
          aria-label={`Current analysis status: ${s.label}`}
        >
          <span className={cn("size-2 rounded-full", s.dot)} />
          {s.label}
        </Link>
        <span className={cn("size-2.5 rounded-full sm:hidden", s.dot)} aria-label={s.label} role="img" />

        <Popover onOpenChange={(open) => !open && markNotificationsRead()}>
          <PopoverTrigger asChild>
            <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications, ${unread} unread`}>
              <Bell />
              {unread > 0 && (
                <span className="absolute top-1 right-1 grid min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-semibold text-gold-foreground">
                  {unread}
                </span>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent align="end" className="w-80 p-0">
            <div className="border-b px-4 py-3">
              <p className="text-sm font-semibold">Notifications</p>
              <p className="text-xs text-muted-foreground">Events from this session only</p>
            </div>
            <div className="max-h-80 overflow-y-auto">
              {notifications.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                  Nothing yet. Analysis results and errors will appear here.
                </p>
              ) : (
                notifications.map((n) => {
                  const Icon = n.kind === "success" ? CircleCheck : n.kind === "error" ? CircleAlert : Info;
                  return (
                    <div key={n.id} className="flex gap-3 border-b px-4 py-3 last:border-b-0">
                      <Icon className={cn("mt-0.5 size-4 shrink-0", n.kind === "success" ? "text-success" : n.kind === "error" ? "text-destructive" : "text-info")} />
                      <div className="min-w-0">
                        <p className="text-sm font-medium">{n.title}</p>
                        <p className="text-xs break-words text-muted-foreground">{n.detail}</p>
                        <p className="mt-1 font-mono text-[10px] text-muted-foreground">{formatDateTime(n.time)}</p>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </PopoverContent>
        </Popover>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button type="button" className="flex items-center gap-2 rounded-full p-0.5 pr-0.5 transition-colors hover:bg-accent lg:pr-3" aria-label="User profile">
              <span className="grid size-8 place-items-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                {initials(settings.profile.name)}
              </span>
              <span className="hidden text-left leading-tight lg:block">
                <span className="block text-xs font-semibold">{settings.profile.name || "Your profile"}</span>
                <span className="block text-[11px] text-muted-foreground">{settings.profile.role || "Role not set"}</span>
              </span>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuLabel>
              <p className="text-sm">{settings.profile.name || "Your profile"}</p>
              <p className="text-xs font-normal text-muted-foreground">{settings.profile.email || "No email set"}</p>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/settings">
                <UserRound /> Profile settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/settings">
                <Settings /> Analysis configuration
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <CommandDialog open={searchOpen} onOpenChange={setSearchOpen}>
        <CommandInput placeholder="Search modules and uploaded files…" />
        <CommandList>
          <CommandEmpty>No matching module or file.</CommandEmpty>
          {NAV_GROUPS.map((group) => (
            <CommandGroup key={group.label} heading={group.label}>
              {group.items.map((item) => (
                <CommandItem
                  key={item.url}
                  value={`${item.title} ${item.hint}`}
                  onSelect={() => {
                    setSearchOpen(false);
                    void navigate({ to: item.url });
                  }}
                >
                  <item.icon />
                  <span>{item.title}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{item.hint}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          ))}
          {items.length > 0 && (
            <CommandGroup heading="Uploaded files">
              {items.map((item) => (
                <CommandItem
                  key={item.id}
                  value={`file ${item.file.name}`}
                  onSelect={() => {
                    setSearchOpen(false);
                    void navigate({ to: item.result ? "/detection" : "/upload" });
                  }}
                >
                  <Search />
                  <span className="truncate">{item.file.name}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{item.status}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </CommandDialog>
    </header>
  );
}
