"use client";

import { Shield, User } from "lucide-react";
import { useState } from "react";
import { PageTitle } from "@/shared/layout/PageTitle";
import { Card, CardBody } from "@/shared/ui/Card";
import { cn } from "@/shared/utils/cn";
import { ACCOUNT_ITEMS, type AccountItemId } from "./accountForm";
import { ProfileTab } from "./ProfileTab";
import { SecurityTab } from "./SecurityTab";

const ICONS = { profile: User, security: Shield } as const;

/** Account Management (the old "Account Settings"): a list on the left, the chosen item on the right. */
export function AccountPage() {
  const [active, setActive] = useState<AccountItemId>("profile");
  const item = ACCOUNT_ITEMS.find((i) => i.id === active) ?? ACCOUNT_ITEMS[0];
  return (
    <>
      <PageTitle title="Account Settings" hideBack />
      <div className="grid gap-4 md:grid-cols-[14rem_1fr]">
        <nav aria-label="Account settings" className="rounded-lg border border-border bg-surface">
          <ul>
            {ACCOUNT_ITEMS.map((i) => {
              const Icon = ICONS[i.id];
              return (
                <li key={i.id}>
                  <button
                    type="button"
                    aria-current={active === i.id ? "page" : undefined}
                    onClick={() => setActive(i.id)}
                    className={cn(
                      "flex w-full items-center gap-2 px-4 py-3 text-left hover:bg-surface-muted",
                      active === i.id && "bg-surface-muted font-medium text-primary",
                    )}
                  >
                    <Icon className="size-4" aria-hidden /> {i.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
        <Card>
          <CardBody className="space-y-5">
            <div>
              <h2 className="text-base font-semibold">{item.label}</h2>
              <p className="text-sm text-muted">Manage your {item.label.toLowerCase()}</p>
            </div>
            {active === "profile" ? <ProfileTab /> : <SecurityTab />}
          </CardBody>
        </Card>
      </div>
    </>
  );
}
