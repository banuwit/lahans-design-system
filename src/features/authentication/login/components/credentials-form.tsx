"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import { EyeIcon, EyeOffIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group";

// Input ukuran besar (h-10). Label visual dihilangkan; aria-label menjaga aksesibilitas.
export function CredentialsForm() {
  const id = useId();
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        // UI preview: no authentication yet, so go straight to the dashboard.
        router.push("/dashboard");
      }}
    >
      <FieldGroup className="gap-3">
        <Field>
          <Input
            id={`${id}-email`}
            name="email"
            type="email"
            autoComplete="username"
            placeholder="Email"
            aria-label="Email"
            className="h-10 px-3"
            required
          />
        </Field>
        <Field>
          <InputGroup className="h-10">
            <InputGroupInput
              id={`${id}-password`}
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Password"
              aria-label="Password"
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
      </FieldGroup>
      <Button type="submit" size="lg" className="h-10 w-full">
        Sign in
      </Button>
    </form>
  );
}
