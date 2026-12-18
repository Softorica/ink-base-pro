"use client";

import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function GalleryOverlays() {
  const t = useTranslations("design");
  return (
    <div className="flex flex-wrap gap-2">
      <Dialog>
        <DialogTrigger asChild><Button type="button" variant="outline">{t("openDialog")}</Button></DialogTrigger>
        <DialogContent>
          <DialogTitle>{t("dialogTitle")}</DialogTitle>
          <DialogDescription>{t("dialogBody")}</DialogDescription>
          <DialogClose asChild><Button type="button" className="mt-4" variant="outline">{t("close")}</Button></DialogClose>
        </DialogContent>
      </Dialog>
      <Sheet>
        <SheetTrigger asChild><Button type="button" variant="outline">{t("openSheet")}</Button></SheetTrigger>
        <SheetContent>
          <SheetHeader><SheetTitle>{t("sheetTitle")}</SheetTitle></SheetHeader>
        </SheetContent>
      </Sheet>
      <DropdownMenu>
        <DropdownMenuTrigger asChild><Button type="button" variant="outline">{t("menu")}</Button></DropdownMenuTrigger>
        <DropdownMenuContent><DropdownMenuItem>{t("item")}</DropdownMenuItem></DropdownMenuContent>
      </DropdownMenu>
      <Tooltip>
        <TooltipTrigger asChild><Button type="button" variant="ghost">{t("tip")}</Button></TooltipTrigger>
        <TooltipContent>{t("tipBody")}</TooltipContent>
      </Tooltip>
      <Button type="button" onClick={() => toast.success(t("toastBody"))}>{t("toast")}</Button>
    </div>
  );
}
