import Link from "next/link";
import type { ReactNode } from "react";

import type { CommunityAuthor, CommunityCompany } from "@/features/community/types/communityTypes";
import { authorIdentity } from "@/features/community/utils/community";
import { UserAvatar } from "@/features/user/components/UserAvatar";
import { cn } from "@/lib/utils";

interface AuthorLineProps {
  author: CommunityAuthor;
  company: CommunityCompany;
  stamp: string;
  linksToStudent: boolean;
  isSmall?: boolean;
  children?: ReactNode;
}

export function AuthorLine({ author, company, stamp, linksToStudent, isSmall = false, children }: AuthorLineProps) {
  const { name, imagePath } = authorIdentity(author, company);

  return (
    <div className="flex items-start gap-3">
      <UserAvatar name={name} imagePath={imagePath} className={isSmall ? "size-9 text-xs" : "size-11"} />
      <div className={cn("min-w-0 flex-1", isSmall && "rounded-xl bg-muted px-3 py-2")}>
        <p className={cn("flex flex-wrap items-center gap-x-2 leading-tight font-bold wrap-anywhere", isSmall && "text-sm")}>
          {linksToStudent && author.studentId ? (
            <Link href={`/app/alunos/${author.studentId}`} className="hover:underline">
              {name}
            </Link>
          ) : (
            name
          )}
          {author.staff && <span className="rounded-full bg-brand px-2 py-0.5 text-xs font-semibold text-brand-foreground">Academia</span>}
        </p>
        <p className={cn("text-muted-foreground", isSmall ? "text-xs" : "text-sm")}>
          {stamp}
          {author.staff && author.name && ` · por ${author.name}`}
        </p>
        {children}
      </div>
    </div>
  );
}
