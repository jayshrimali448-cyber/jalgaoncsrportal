import type { useNavigate } from "@tanstack/react-router";

import type { NotifLink, Role } from "@/types";

export function openNotifLink(navigate: ReturnType<typeof useNavigate>, link: NotifLink, role: Role) {
  switch (link.kind) {
    case "receiver-documents":
      return navigate({ to: "/receiver/documents" });
    case "admin-documents":
      return navigate({ to: "/admin/documents" });
    case "donor-application":
      return navigate({ to: "/donor/applications/$appId", params: { appId: link.id } });
    case "receiver-applications":
      return navigate({ to: "/receiver/applications" });
    case "project":
      return navigate({ to: "/account/projects/$projectId", params: { projectId: link.id } });
    case "opportunity":
      if (role === "receiver")
        return navigate({ to: "/receiver/opportunities/$oppId", params: { oppId: link.id } });
      if (role === "donor")
        return navigate({ to: "/donor/opportunities/$oppId", params: { oppId: link.id } });
      return navigate({ to: "/admin/opportunities" });
    case "help":
      return navigate({ to: "/account/help" });
    case "admin-help":
      return navigate({ to: "/admin/help" });
    case "admin-stories":
      return navigate({ to: "/admin/stories" });
    case "admin-users":
      return navigate({ to: "/admin/users" });
    case "admin-opportunities":
      return navigate({ to: "/admin/opportunities" });
  }
}

export const dashboardPath = (role: Role) =>
  role === "donor" ? "/donor" : role === "receiver" ? "/receiver" : "/admin";
