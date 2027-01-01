"use client";

import { CircleHelp, Route } from "lucide-react";
import dynamic from "next/dynamic";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { getHelpTopic } from "@/features/help/utils/helpTopics";
import { PageTour, findTarget } from "@/features/tour/components/PageTour";
import { stepsFor, visibleSteps, type TourStep } from "@/features/tour/utils/tourSteps";

const HelpDialog = dynamic(() => import("@/features/help/components/HelpDialog").then((module) => module.HelpDialog), { ssr: false });

function ScreenHelp({ pathname }: { pathname: string }) {
  const topic = getHelpTopic(pathname);
  const steps = stepsFor(pathname);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [tour, setTour] = useState<TourStep[] | null>(null);
  const afterCloseRef = useRef<(() => void) | null>(null);

  const actions = [
    ...(steps.length > 0 ? [{ label: "Tour", description: "Tour guiado desta tela", icon: Route, run: () => setTour(visibleSteps(steps, (target) => findTarget(target) !== null)) }] : []),
    ...(topic ? [{ label: "Ajuda", description: "Ajuda desta tela", icon: CircleHelp, run: () => setIsHelpOpen(true) }] : []),
  ];

  if (actions.length === 0) return null;

  return (
    <div className="flex items-center gap-1" data-tour="app-help">
      {actions.map(({ label, description, icon: Icon, run }) => (
        <Button
          key={label}
          type="button"
          variant="ghost"
          className="hidden h-10 gap-2 rounded-full px-3 text-sm text-muted-foreground lg:inline-flex"
          title={description}
          aria-label={description}
          onClick={run}
        >
          <Icon className="size-5" aria-hidden="true" />
          <span className="hidden xl:inline">{label}</span>
        </Button>
      ))}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button type="button" variant="ghost" size="icon" className="rounded-full text-muted-foreground lg:hidden" aria-label="Ajuda e tour desta tela">
            <CircleHelp className="size-5" aria-hidden="true" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          className="min-w-56"
          onCloseAutoFocus={(event) => {
            const run = afterCloseRef.current;
            if (!run) return;
            afterCloseRef.current = null;
            event.preventDefault();
            run();
          }}
        >
          {actions.map(({ label, description, icon: Icon, run }) => (
            <DropdownMenuItem
              key={label}
              className="min-h-11"
              onSelect={() => {
                afterCloseRef.current = run;
              }}
            >
              <Icon aria-hidden="true" /> {description}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {topic && isHelpOpen && <HelpDialog topic={topic} onClose={() => setIsHelpOpen(false)} />}
      {tour && tour.length > 0 && <PageTour steps={tour} onFinish={() => setTour(null)} />}
    </div>
  );
}

export function HelpMenu() {
  const pathname = usePathname();

  return <ScreenHelp key={pathname} pathname={pathname} />;
}
