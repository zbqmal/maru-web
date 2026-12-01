"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { ChevronDown, LogOut, Menu, User } from "lucide-react";
import Avatar from "@/components/ui/avatar";
import type { AuthUser } from "@/lib/api/auth";
import { logout } from "@/lib/api/auth";
import { getErrorMessage } from "@/lib/api/errors";
import UserMenuItem from "./user-menu-item";
import GroupSelector from "../groups/group-selector";

type TopNavProps = {
  currentUser: AuthUser;
  /** Opens the navigation drawer on small screens. */
  onOpenMenu?: () => void;
};

const TopNav = ({ currentUser, onOpenMenu }: TopNavProps) => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState<string | null>(null);

  const logoutMutation = useMutation({
    mutationFn: logout,
    onSuccess: async () => {
      setUserMenuOpen(false);
      setLogoutError(null);
      queryClient.clear();
      router.replace("/login");
      router.refresh();
    },
    onError: (error) => {
      setLogoutError(getErrorMessage(error));
    },
  });

  return (
    <header className="flex h-14 shrink-0 items-center gap-2 border-b border-border bg-surface px-3 md:gap-4 md:px-6">
      {onOpenMenu && (
        <button
          type="button"
          aria-label="메뉴 열기"
          onClick={onOpenMenu}
          className="rounded-lg p-2 text-muted-foreground hover:bg-surface-muted md:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
      )}

      {/* Group switcher */}
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <GroupSelector />
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-2">
        {/* User menu */}
        <div className="relative">
          <button
            aria-label="사용자 메뉴"
            aria-expanded={userMenuOpen}
            onClick={() => setUserMenuOpen((v) => !v)}
            className="flex items-center gap-1.5 rounded-full px-2 py-1 hover:bg-surface-muted"
          >
            <Avatar fallback={currentUser.name} size="sm" />
            <span className="hidden text-sm font-medium text-foreground sm:inline">
              {currentUser.name}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-muted" />
          </button>

          {userMenuOpen && (
            <>
              {/* Backdrop to close */}
              <div
                className="fixed inset-0 z-10"
                onClick={() => setUserMenuOpen(false)}
                aria-hidden="true"
              />
              <div className="absolute right-0 z-20 mt-2 w-56 max-w-[calc(100vw-1.5rem)] rounded-xl border border-border bg-surface py-1 shadow-lg">
                <div className="border-b border-border px-4 py-3">
                  <p className="truncate text-sm font-semibold text-foreground">
                    {currentUser.name}
                  </p>
                  <p className="truncate text-xs text-muted-foreground">{currentUser.email}</p>
                </div>
                <UserMenuItem
                  href="/profile"
                  icon={User}
                  label="프로필"
                  onClick={() => setUserMenuOpen(false)}
                />
                <hr className="my-1 border-border" />
                {logoutError && (
                  <p role="alert" className="px-4 py-2 text-xs text-destructive">
                    {logoutError}
                  </p>
                )}
                <button
                  onClick={() => logoutMutation.mutate()}
                  disabled={logoutMutation.isPending}
                  className="flex w-full items-center gap-2.5 px-4 py-2 text-sm text-foreground hover:bg-surface-muted"
                >
                  <LogOut className="h-4 w-4 text-muted-foreground" />
                  {logoutMutation.isPending ? "로그아웃 중..." : "로그아웃"}
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

export default TopNav;
