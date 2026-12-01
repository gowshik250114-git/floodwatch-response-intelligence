import { Link, useRouterState } from "@tanstack/react-router";
import { LogoMark } from "@/components/common/Logo";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from "@/components/ui/sidebar";
import { useSession } from "@/context/SessionContext";
import { NAV_GROUPS } from "./nav";

export function AppSidebar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { state, isMobile, setOpenMobile } = useSidebar();
  const { settings } = useSession();
  const collapsed = state === "collapsed" && !isMobile;

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-2.5 px-1 py-1.5" onClick={() => setOpenMobile(false)}>
          <LogoMark className="size-8 shrink-0" />
          {!collapsed && (
            <span className="min-w-0 leading-tight">
              <span className="block text-[15px] font-semibold tracking-tight text-sidebar-accent-foreground">
                Disaster<span className="text-sidebar-primary">AI</span>
              </span>
              <span className="block truncate text-[10px] tracking-[0.14em] text-sidebar-foreground/70 uppercase">
                Assessment &amp; Response
              </span>
            </span>
          )}
        </Link>
      </SidebarHeader>
      <SidebarContent>
        {NAV_GROUPS.map((group) => (
          <SidebarGroup key={group.label}>
            <SidebarGroupLabel className="text-[10px] tracking-[0.16em] text-sidebar-foreground/55 uppercase">
              {group.label}
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {group.items.map((item) => {
                  const active = pathname === item.url;
                  return (
                    <SidebarMenuItem key={item.url}>
                      <SidebarMenuButton
                        asChild
                        isActive={active}
                        tooltip={item.title}
                        className="relative data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground"
                      >
                        <Link to={item.url} onClick={() => setOpenMobile(false)}>
                          {active && <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-sidebar-primary" />}
                          <item.icon className={active ? "text-sidebar-primary" : ""} />
                          <span>{item.title}</span>
                        </Link>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  );
                })}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        ))}
      </SidebarContent>
      {!collapsed && (
        <SidebarFooter className="border-t border-sidebar-border">
          <div className="rounded-md bg-sidebar-accent/60 px-3 py-2 text-[11px] leading-relaxed text-sidebar-foreground/80">
            <p className="font-medium text-sidebar-accent-foreground">Analysis backend</p>
            <p className="truncate font-mono">{settings.apiBaseUrl}</p>
          </div>
        </SidebarFooter>
      )}
      <SidebarRail />
    </Sidebar>
  );
}
