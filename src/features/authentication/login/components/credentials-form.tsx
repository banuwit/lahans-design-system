"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Spinner } from "@/components/ui/spinner";

// Permukaan kaca kecil (field, tombol ikon) dan bentuk pil field + tombol utama.
const glassInset = "bg-(image:--login-glass-inset) shadow-(--login-reflection)";
const pill = "h-12.5 overflow-hidden rounded-full min-[681px]:h-12 max-[680px]:[@media(max-height:640px)]:h-11.5";

// Di ponsel form ini menjadi kartu kaca sendiri; mulai 681px ia menyatu dengan panel login.
export function CredentialsForm() {
  const id = useId();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="mx-3 rounded-[1.75rem] border border-(--login-rim) bg-(image:--login-glass) px-(--login-inset) py-[clamp(1.625rem,5svh,3rem)] shadow-(--login-pane-shadow) backdrop-blur-[24px] backdrop-saturate-[1.2] min-[681px]:mx-0 min-[681px]:rounded-none min-[681px]:border-0 min-[681px]:bg-none min-[681px]:p-0 min-[681px]:shadow-none min-[681px]:backdrop-filter-none max-[680px]:[@media(max-height:640px)]:pt-3.5 max-[680px]:[@media(max-height:640px)]:pb-3"
      onSubmit={(event) => {
        event.preventDefault();
        // UI preview: no authentication yet, so go straight to the dashboard.
        startTransition(() => router.push("/dashboard"));
      }}
    >
      <FieldGroup className="gap-3.5 min-[681px]:gap-4 max-[680px]:[@media(max-height:640px)]:gap-1.75">
        <Field className="gap-1.25 min-[681px]:gap-1.5">
          <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
          <InputGroup className={`${pill} ${glassInset}`}>
            <InputGroupAddon className="pr-1.25 pl-3.5 text-foreground">
              <MailIcon className="size-4.5" />
            </InputGroupAddon>
            <InputGroupInput
              id={`${id}-email`}
              name="email"
              type="email"
              autoComplete="username"
              placeholder="name@company.com"
              spellCheck={false}
              className="h-full"
              required
            />
          </InputGroup>
        </Field>
        <Field className="gap-1.25 min-[681px]:gap-1.5">
          <FieldLabel htmlFor={`${id}-password`}>Password</FieldLabel>
          <InputGroup className={`${pill} ${glassInset}`}>
            <InputGroupAddon className="pr-1.25 pl-3.5 text-foreground">
              <LockIcon className="size-4.5" />
            </InputGroupAddon>
            <InputGroupInput
              id={`${id}-password`}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="your password"
              className="h-full"
              required
            />
            <InputGroupAddon align="inline-end" className="pr-2.75 has-[>button]:mr-0">
              <InputGroupButton
                size="icon-sm"
                className={`rounded-full text-muted-foreground ${glassInset}`}
                aria-label="Show password"
                aria-pressed={showPassword}
                aria-controls={`${id}-password`}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        {/* Warna tombol = primary aplikasi aktif (--primary tidak di-override di login-page.css).
            Hover = tampilan hover:bg-primary/80 tombol biasa di atas card, dibuat solid
            karena di sini alasnya kaca tembus pandang. */}
        <Button
          type="submit"
          className={`${pill} mt-1 w-full min-[681px]:mt-0 border-white/40 bg-(image:--login-sheen) bg-clip-border shadow-(--login-submit-shadow) hover:bg-[color-mix(in_oklab,var(--primary)_80%,var(--card))]`}
          disabled={isPending}
        >
          {isPending ? <Spinner aria-label="Signing in…" /> : null}
          Sign in
        </Button>
      </FieldGroup>
    </form>
  );
}
