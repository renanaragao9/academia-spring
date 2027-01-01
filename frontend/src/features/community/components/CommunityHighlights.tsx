"use client";

import { Award, Cake, Megaphone, UserPlus, type LucideIcon } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";

import { IconCircle } from "@/components/IconCircle";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import type { CommunityApi } from "@/features/community/services/communityApi";
import type { CommunityHighlights as Highlights, CommunityNotice, CommunityPerson } from "@/features/community/types/communityTypes";
import { arrivalLabel, completesYear, excerpt, stampLabel, tenureLabel, upcomingLabel } from "@/features/community/utils/community";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { cn } from "@/lib/utils";

const VISIBLE = 4;

function SideCard({ icon, title, count, children }: { icon: LucideIcon; title: string; count?: number; children: ReactNode }) {
  return (
    <section className="rounded-xl border bg-card p-4">
      <h3 className="mb-3 flex items-center gap-2 font-bold">
        <IconCircle icon={icon} className="size-9 [&_svg]:size-5" />
        {title}
        {count !== undefined && count > 0 && <span className="ml-auto rounded-full bg-brand px-2 py-0.5 text-xs text-brand-foreground tabular-nums">{count}</span>}
      </h3>
      {children}
    </section>
  );
}

interface PeopleCardProps {
  icon: LucideIcon;
  title: string;
  empty: string;
  people: CommunityPerson[];
  linksToStudents: boolean;
  describe: (person: CommunityPerson) => { detail: string; tag?: string; isToday?: boolean };
}

function PeopleCard({ icon, title, empty, people, linksToStudents, describe }: PeopleCardProps) {
  const [showsAll, setShowsAll] = useState(false);
  const visible = showsAll ? people : people.slice(0, VISIBLE);
  const todayCount = people.filter((person) => describe(person).isToday).length;

  return (
    <SideCard icon={icon} title={title} count={todayCount}>
      {people.length === 0 ? (
        <p className="text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {visible.map((person) => {
            const { detail, tag, isToday } = describe(person);
            const name = person.student.name ?? "Aluno";

            return (
              <li key={person.student.studentId} className="flex items-center gap-3">
                <UserAvatar name={name} imagePath={person.student.imagePath} className="size-10 text-sm" />
                <div className="min-w-0 flex-1">
                  {linksToStudents ? (
                    <Link href={`/app/alunos/${person.student.studentId}`} className="block truncate text-sm font-bold hover:underline">
                      {name}
                    </Link>
                  ) : (
                    <p className="truncate text-sm font-bold">{name}</p>
                  )}
                  <p className="truncate text-xs text-muted-foreground">{detail}</p>
                </div>
                {tag && <span className={cn("shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold", isToday ? "bg-brand text-brand-foreground" : "bg-muted")}>{tag}</span>}
              </li>
            );
          })}
        </ul>
      )}
      {people.length > VISIBLE && (
        <button type="button" onClick={() => setShowsAll((current) => !current)} className="mt-3 cursor-pointer rounded-sm text-sm font-semibold underline underline-offset-4 outline-none hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/50">
          {showsAll ? "Ver menos" : `Ver todos (+${people.length - VISIBLE})`}
        </button>
      )}
    </SideCard>
  );
}

function NoticesCard({ notices, today }: { notices: CommunityNotice[]; today: string }) {
  const [opened, setOpened] = useState<CommunityNotice | null>(null);

  return (
    <SideCard icon={Megaphone} title="Avisos da academia">
      {notices.length === 0 ? (
        <p className="text-sm text-muted-foreground">Nenhum aviso recente.</p>
      ) : (
        <ul className="flex flex-col divide-y">
          {notices.map((notice) => (
            <li key={notice.id}>
              <button type="button" onClick={() => setOpened(notice)} className="w-full cursor-pointer rounded-sm py-2 text-left outline-none hover:text-brand focus-visible:ring-3 focus-visible:ring-ring/50">
                <span className="line-clamp-2 text-sm font-semibold wrap-anywhere">{excerpt(notice.content, 120) || "Foto"}</span>
                <span className="text-xs text-muted-foreground">{stampLabel(notice.createdAt, today)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
      {opened && (
        <Dialog open onOpenChange={(isOpen) => !isOpen && setOpened(null)}>
          <DialogContent className="max-h-[90dvh] overflow-y-auto sm:max-w-xl">
            <DialogHeader>
              <DialogTitle>Aviso da academia</DialogTitle>
              <DialogDescription>{stampLabel(opened.createdAt, today)}</DialogDescription>
            </DialogHeader>
            {opened.content && <p className="whitespace-pre-line wrap-anywhere">{opened.content}</p>}
            {opened.imagePath && <Image src={opened.imagePath} alt="Foto do aviso" width={1200} height={900} unoptimized className="h-auto w-full rounded-lg" />}
          </DialogContent>
        </Dialog>
      )}
    </SideCard>
  );
}

interface CommunityHighlightsProps {
  api: CommunityApi;
  today: string;
  version: number;
  linksToStudents: boolean;
}

export function CommunityHighlights({ api, today, version, linksToStudents }: CommunityHighlightsProps) {
  const [highlights, setHighlights] = useState<Highlights | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    api.highlights().then(
      (found) => {
        if (!isCurrent) return;
        setHighlights(found);
        setHasFailed(false);
      },
      () => isCurrent && setHasFailed(true),
    );

    return () => {
      isCurrent = false;
    };
  }, [api, version]);

  if (!highlights) {
    if (hasFailed) return <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">Não foi possível carregar os destaques.</p>;

    return (
      <>
        <Skeleton className="h-48 w-full rounded-xl" />
        <Skeleton className="h-48 w-full rounded-xl" />
      </>
    );
  }

  return (
    <>
      <PeopleCard
        icon={Cake}
        title="Aniversariantes"
        empty="Nenhum aniversário nos próximos 30 dias."
        people={highlights.birthdays}
        linksToStudents={linksToStudents}
        describe={({ date }) => {
          const isToday = date === today;

          return { detail: isToday ? "Faz aniversário hoje" : "Próximo aniversário", tag: isToday ? "🎂 Hoje" : upcomingLabel(date, today), isToday };
        }}
      />
      <PeopleCard
        icon={Award}
        title="Tempo de academia"
        empty="Nenhum aluno com data de entrada."
        people={highlights.veterans}
        linksToStudents={linksToStudents}
        describe={({ date }) => {
          const isToday = completesYear(date, today);

          return { detail: `Desde ${date.split("-").reverse().join("/")}`, tag: `${isToday ? "🎉 " : ""}${tenureLabel(date, today)}`, isToday };
        }}
      />
      <PeopleCard icon={UserPlus} title="Quem chegou" empty="Ninguém novo nos últimos 30 dias." people={highlights.newcomers} linksToStudents={linksToStudents} describe={({ date }) => ({ detail: "Dê as boas-vindas", tag: arrivalLabel(date, today), isToday: date === today })} />
      <NoticesCard notices={highlights.notices} today={today} />
    </>
  );
}
