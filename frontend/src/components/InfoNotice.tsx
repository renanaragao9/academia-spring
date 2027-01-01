import { Info } from "lucide-react";

import { Alert, AlertDescription } from "@/components/ui/alert";

export function InfoNotice({ message }: { message: string }) {
  return (
    <Alert className="flex flex-col items-center text-center">
      <Info />
      <AlertDescription className="w-full text-center">{message}</AlertDescription>
    </Alert>
  );
}
