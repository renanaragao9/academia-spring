"use client";

import { Eye, EyeOff } from "lucide-react";
import { useState, type ComponentProps } from "react";

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupInput } from "@/components/ui/input-group";

export function PasswordInput({ disabled, ...props }: Omit<ComponentProps<typeof InputGroupInput>, "type">) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <InputGroup>
      <InputGroupInput {...props} disabled={disabled} type={isVisible ? "text" : "password"} />
      <InputGroupAddon align="inline-end">
        <InputGroupButton size="icon-xs" className="cursor-pointer" aria-label={isVisible ? "Ocultar senha" : "Mostrar senha"} aria-pressed={isVisible} disabled={disabled} onClick={() => setIsVisible((current) => !current)}>
          {isVisible ? <EyeOff /> : <Eye />}
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>
  );
}
