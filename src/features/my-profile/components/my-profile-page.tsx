import Link from "next/link";
import { CircleCheckIcon, CircleMinusIcon, KeyRoundIcon } from "lucide-react";

import { AppBody } from "@/components/app-body";
import { PageHeading } from "@/components/page-heading";
import { initials } from "@/components/person-avatar";
import { StatusBadge } from "@/components/status-badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { myProfile } from "@/mocks/my-profile.mock";

const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

// Waktu sign-in ditampilkan dalam WIB, zona kantor pusat.
const dateTimeFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "Asia/Jakarta",
});

const formatDate = (value: string) => dateFormatter.format(new Date(value));

type Field = { label: string; value: string; mono?: boolean };

function Fields({ items, className }: { items: Field[]; className?: string }) {
  return (
    <dl className={cn("grid gap-5", className)}>
      {items.map((item) => (
        <div key={item.label} className="min-w-0">
          <dt className="mb-1 text-xs text-muted-foreground">{item.label}</dt>
          <dd className={cn("text-sm break-words", item.mono && "font-mono")}>
            {item.value || "—"}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function MyProfilePage() {
  // Titik sambung API: ganti dengan profil dari session saat auth tersedia.
  const profile = myProfile;
  const active = profile.status === "active";

  return (
    <AppBody>
      <PageHeading title="My Profile" currentPage="My Profile">
        <Button
          variant="outline"
          nativeButton={false}
          render={<Link href="/change-password" />}
        >
          <KeyRoundIcon data-icon="inline-start" />
          Change password
        </Button>
      </PageHeading>

      {/* Identitas + fakta penempatan dalam satu permukaan bergaris, seperti KpiStrip. */}
      <Card className="shrink-0 gap-0 py-0">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 p-(--card-spacing)">
          <span
            aria-hidden
            className="grid size-16 shrink-0 place-items-center rounded-full bg-primary font-heading text-xl font-semibold text-primary-foreground"
          >
            {initials(profile.name)}
          </span>
          {/* basis-48: di layar sempit badge turun ke baris sendiri, nama tidak terpotong. */}
          <div className="min-w-0 flex-1 basis-48">
            <h2 className="truncate font-heading text-xl font-semibold tracking-tight">
              {profile.name}
            </h2>
            <p className="truncate text-sm text-muted-foreground">
              {profile.position} · {profile.division}
            </p>
            <p className="font-mono text-xs text-muted-foreground">
              ID {profile.employeeId}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            <StatusBadge tone={active ? "emerald" : "slate"}>
              {active ? (
                <CircleCheckIcon data-icon="inline-start" />
              ) : (
                <CircleMinusIcon data-icon="inline-start" />
              )}
              {active ? "Active" : "Inactive"}
            </StatusBadge>
            <StatusBadge tone="blue">{profile.employmentType}</StatusBadge>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-px border-t bg-border lg:grid-cols-4">
          {[
            { label: "Branch", value: profile.branch },
            { label: "Department", value: profile.department },
            { label: "Reports to", value: profile.reportsTo },
            { label: "Joined", value: formatDate(profile.joinDate) },
          ].map((item) => (
            <div key={item.label} className="min-w-0 bg-card px-(--card-spacing) py-4">
              <dt className="mb-1 text-xs text-muted-foreground">{item.label}</dt>
              <dd className="truncate text-sm font-medium">{item.value}</dd>
            </div>
          ))}
        </dl>
      </Card>

      <div className="grid items-start gap-4 lg:grid-cols-3">
        {/* Tab di tepi atas card (garis bawah), sama dengan halaman Item. */}
        <Tabs defaultValue="personal" className="min-w-0 lg:col-span-2">
          <Card className="gap-0 py-0">
            {/* Dua tab pendek selalu muat, jadi tanpa overflow-x-auto (yang memunculkan scrollbar vertikal 1px). */}
            <div className="border-b px-4 pt-2 sm:px-6">
              <TabsList variant="line" aria-label="Profile details" className="h-11">
                <TabsTrigger value="personal" className="data-active:font-semibold">
                  Personal information
                </TabsTrigger>
                <TabsTrigger value="employment" className="data-active:font-semibold">
                  Employment
                </TabsTrigger>
              </TabsList>
            </div>
            <CardContent className="min-w-0 py-(--card-spacing)">
              <TabsContent value="personal">
                <Fields
                  className="sm:grid-cols-2"
                  items={[
                    { label: "Full name", value: profile.name },
                    { label: "Date of birth", value: formatDate(profile.birthDate) },
                    { label: "Email", value: profile.email },
                    { label: "Phone", value: profile.phone },
                    { label: "Address", value: profile.address },
                  ]}
                />
              </TabsContent>
              <TabsContent value="employment">
                <Fields
                  className="sm:grid-cols-2"
                  items={[
                    { label: "Employee ID", value: profile.employeeId, mono: true },
                    { label: "Position", value: profile.position },
                    { label: "Division", value: profile.division },
                    { label: "Department", value: profile.department },
                    { label: "Grade", value: profile.grade },
                    { label: "Employment type", value: profile.employmentType },
                    { label: "Branch", value: profile.branch },
                    { label: "Join date", value: formatDate(profile.joinDate) },
                  ]}
                />
              </TabsContent>
            </CardContent>
          </Card>
        </Tabs>

        <Card>
          <CardHeader>
            <CardTitle>Account &amp; security</CardTitle>
            <CardDescription>How you sign in to Lahans.</CardDescription>
          </CardHeader>
          <CardContent>
            <Fields
              items={[
                { label: "Sign-in email", value: profile.email },
                {
                  label: "Password last changed",
                  value: formatDate(profile.passwordChangedAt),
                },
                {
                  label: "Last sign-in",
                  value: `${dateTimeFormatter.format(new Date(profile.lastSignInAt))} WIB · ${profile.lastSignInDevice}`,
                },
              ]}
            />
          </CardContent>
        </Card>
      </div>
    </AppBody>
  );
}
