"use client";

import { useId, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";
import { Label } from "@/components/ui/label";
import { Spinner } from "@/components/ui/spinner";

// Input ukuran besar (h-10) dengan label terlihat, supaya nama field tidak hilang
// saat pengguna mulai mengetik.
export function CredentialsForm() {
  const id = useId();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();

  return (
    <form
      className="flex flex-col gap-6"
      onSubmit={(event) => {
        event.preventDefault();
        // UI preview: no authentication yet, so go straight to the dashboard.
        startTransition(() => router.push("/dashboard"));
      }}
    >
      <FieldGroup className="gap-4">
        <Field className="gap-2">
          <FieldLabel htmlFor={`${id}-email`}>Email</FieldLabel>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="username"
            placeholder="name@company.com"
            className="h-10 px-3"
            required
          />
        </Field>
        <Field className="gap-2">
          <FieldLabel htmlFor={`${id}-password`}>Password</FieldLabel>
          <InputGroup className="h-10">
            <InputGroupInput
              id={`${id}-password`}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              className="px-3"
              required
            />
            <InputGroupAddon align="inline-end">
              <InputGroupButton
                size="icon-xs"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                aria-controls={`${id}-password`}
                onClick={() => setShowPassword((visible) => !visible)}
              >
                {showPassword ? <EyeOffIcon /> : <EyeIcon />}
              </InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </Field>
        <Label className="w-fit font-normal">
          <Checkbox name="remember" />
          Keep me signed in
        </Label>
      </FieldGroup>
      <div className="flex flex-col gap-4">
        <Button type="submit" size="lg" className="h-10 w-full" disabled={isPending}>
          {isPending ? <Spinner aria-label="Signing in" /> : null}
          Sign in
        </Button>
        <p className="text-center text-sm text-balance text-muted-foreground">
          Forgot your password? Ask your administrator to reset it.
        </p>
      </div>
    </form>
  );
}
