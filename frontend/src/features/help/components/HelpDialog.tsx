"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { MarkdownViewer } from "@/features/help/components/MarkdownViewer";
import { HELP_DOCS } from "@/features/help/docs";
import type { HelpTopic } from "@/features/help/utils/helpTopics";

export function HelpDialog({ topic, onClose }: { topic: HelpTopic; onClose: () => void }) {
  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-4xl">
        <DialogHeader>
          <DialogTitle>Ajuda: {topic.title}</DialogTitle>
          <DialogDescription className="sr-only">Guia de uso da tela {topic.title}.</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain pr-1">
          <MarkdownViewer source={HELP_DOCS[topic.id]} />
        </div>

        <DialogFooter>
          <Button variant="outline" className="w-full sm:w-auto" onClick={onClose}>
            Fechar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
