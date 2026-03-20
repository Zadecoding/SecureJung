"use client";

import Link from "next/link";
import { useRef } from "react";
import { LogOut, ScanLine, Settings } from "lucide-react";

import { signOutAction } from "@/lib/actions/auth";
import type { ViewerProfile } from "@/types/security";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

function initials(name: string) {
  return name
    .split(" ")
    .map((part) => part[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function UserMenu({
  profile,
  demoMode,
}: {
  profile: ViewerProfile;
  demoMode: boolean;
}) {
  const signOutFormRef = useRef<HTMLFormElement>(null);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="h-12 rounded-full px-2.5">
          <Avatar className="h-8 w-8">
            {profile.avatarUrl ? <AvatarImage src={profile.avatarUrl} alt={profile.fullName} /> : null}
            <AvatarFallback>{initials(profile.fullName)}</AvatarFallback>
          </Avatar>
          <div className="hidden text-left sm:block">
            <p className="text-sm font-medium text-slate-100">{profile.fullName}</p>
            <p className="text-xs text-slate-500">{demoMode ? "Demo Workspace" : profile.workspaceLabel}</p>
          </div>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel>
          <div>
            <p>{profile.fullName}</p>
            <p className="mt-1 text-xs font-normal tracking-normal text-slate-500 normal-case">
              {profile.plan} plan
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/scan" className="flex w-full items-center gap-2">
            <ScanLine className="h-4 w-4" />
            New Scan
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem disabled>
          <Settings className="h-4 w-4" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        {demoMode ? (
          <DropdownMenuItem asChild>
            <Link href="/" className="flex w-full items-center gap-2">
              <LogOut className="h-4 w-4" />
              Exit Demo
            </Link>
          </DropdownMenuItem>
        ) : (
          <>
            <form ref={signOutFormRef} action={signOutAction} className="hidden" />
            <DropdownMenuItem
              className="gap-2"
              onSelect={(event) => {
                event.preventDefault();
                signOutFormRef.current?.requestSubmit();
              }}
            >
              <LogOut className="h-4 w-4" />
              Logout
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
