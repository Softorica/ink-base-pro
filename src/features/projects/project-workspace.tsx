"use client";

import Link from "next/link";
import { useState } from "react";
import { useTranslations } from "next-intl";

import { ErrorState } from "@/components/shared/error-state";
import { LoadingState } from "@/components/shared/loading-state";
import { PermissionDenied } from "@/components/shared/permission-denied";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Label } from "@/components/ui/label";
import { BookingForm } from "@/features/calendar/booking-form";
import { useCalendar } from "@/features/calendar/use-calendar";
import { DesignRoom } from "@/features/designs/design-room";
import { projectMoney } from "@/features/projects/project-list";
import { useAddReference, useLinkSession, useProject, useReassignArtist, useSharedMaterials } from "@/features/projects/use-projects";
import { ApiError } from "@/lib/api/client";
import { MAX_REFERENCE_BYTES, type ProjectDetail } from "@/schemas/projects";

export function ProjectWorkspace({ id }: { id: string }) {
  const project = useProject(id);
  const shared = useSharedMaterials(id);
  if (project.isLoading || shared.isLoading) {
    return <LoadingState />;
  }
  if ((project.error instanceof ApiError && project.error.code === "FORBIDDEN") || (shared.error instanceof ApiError && shared.error.code === "FORBIDDEN")) {
    return <PermissionDenied />;
  }
  if (project.isError || shared.isError || !project.data || !shared.data) {
    return <ErrorState onRetry={() => { void project.refetch(); void shared.refetch(); }} />;
  }
  return <Workspace project={project.data} sharedNotes={shared.data.designs.map((item) => item.notes)} />;
}

function Workspace({ project, sharedNotes }: { project: ProjectDetail; sharedNotes: string[] }) {
  const t = useTranslations("projects");
  const calendar = useCalendar(project.artistId);
  const link = useLinkSession(project.id);
  const reassign = useReassignArtist(project.id);
  const [adding, setAdding] = useState(false);
  const [artistId, setArtistId] = useState(project.artistId);
  return (
    <div className="space-y-4">
      <Link href="/projects" className="text-sm text-primary">{t("back")}</Link>
      <header className="space-y-3 rounded-lg border border-border bg-card p-4 shadow-sm">
        <h1 className="text-xl font-semibold">{project.style}</h1>
        <Progress value={project.milestones.length === 0 ? 0 : Math.round((project.milestones.filter((item) => item.done).length / project.milestones.length) * 100)} label={t("milestones")} />
        <p className="text-sm text-muted-foreground">
          <Link href={`/clients/${project.clientId}`} className="underline-offset-4 hover:underline">{project.clientName}</Link>
          {` · ${project.size} · ${project.placement} · ${project.artistName} · ${t(project.status)} · ${projectMoney(project.estimateMinor)}`}
        </p>
      </header>
      {project.canReassign ? (
        <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => { event.preventDefault(); reassign.mutate(artistId); }}>
          <div className="space-y-1.5">
            <Label htmlFor="project-artist">{t("reassign")}</Label>
            <select id="project-artist" className="h-9 rounded-md border border-input bg-transparent px-3 text-sm" value={artistId} onChange={(event) => setArtistId(event.target.value)}>
              {project.artists.map((artist) => <option key={artist.id} value={artist.id}>{artist.name}</option>)}
            </select>
          </div>
          <Button type="submit" variant="outline" disabled={reassign.isPending}>{t("saveArtist")}</Button>
        </form>
      ) : null}
      <section className="space-y-2" aria-label={t("milestones")}>
        <h2 className="text-sm font-semibold">{t("milestones")}</h2>
        <ul className="space-y-1 text-sm">{project.milestones.map((item) => <li key={item.id}>{item.done ? "✓ " : ""}{item.label}</li>)}</ul>
      </section>
      <References project={project} />
      <section className="space-y-2" aria-label={t("sessions")}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">{t("sessions")}</h2>
          <Button type="button" onClick={() => setAdding(true)}>{t("addSession")}</Button>
        </div>
        <ul className="space-y-2">
          {project.sessions.map((session) => (
            <li key={session.id}>
              <Link href={`/calendar/${session.bookingId}`} className="text-sm text-primary">{t("openSession")}</Link>
              <span className="text-sm text-muted-foreground">{session.startsAt ? ` · ${session.startsAt.slice(0, 16).replace("T", " ")} · ${session.status}` : ""}</span>
              {session.done ? <span className="text-sm"> {t("sessionDone")}</span> : null}
            </li>
          ))}
        </ul>
        {adding && calendar.data ? (
          <BookingForm
            view={calendar.data}
            initial={{
              clientId: project.clientId,
              serviceId: calendar.data.services[0]?.id ?? "",
              artistId: calendar.data.artists.some((item) => item.id === project.artistId) ? project.artistId : calendar.data.artists[0]?.id ?? "",
              date: calendar.data.suggestedDate,
              time: "16:30",
              station: "Chair 1",
              notes: "",
              waitlistId: "",
            }}
            onClose={() => setAdding(false)}
            onBooked={(bookingId) => link.mutate(bookingId, { onSuccess: () => setAdding(false) })}
          />
        ) : null}
      </section>
      <section aria-label={t("history")} className="space-y-2">
        <h2 className="text-sm font-semibold">{t("history")}</h2>
        <ul className="space-y-1 text-sm">
          {project.history.map((entry) => <li key={`${entry.at}-${entry.reason}`}>{entry.actorName} · {entry.at} · {entry.reason}</li>)}
        </ul>
      </section>
      <DesignRoom project={project} sharedNotes={sharedNotes} />
    </div>
  );
}

function References({ project }: { project: ProjectDetail }) {
  const t = useTranslations("projects");
  const save = useAddReference(project.id);
  const [previews, setPreviews] = useState<Record<string, string>>({});
  const [error, setError] = useState("");

  function onFile(file: File | undefined) {
    if (!file) {
      return;
    }
    if (file.size > MAX_REFERENCE_BYTES) {
      setError(t("fileTooLarge"));
      return;
    }
    setError("");
    setPreviews((current) => ({ ...current, [file.name]: URL.createObjectURL(file) }));
    save.mutate({ name: file.name, size: file.size, shared: false });
  }

  return (
    <section className="space-y-2" aria-label={t("references")}>
      <h2 className="text-sm font-semibold">{t("references")}</h2>
      <ul className="space-y-2 text-sm">
        {project.references.map((item) => (
          <li key={item.id}>
            {previews[item.name] ? <span role="img" aria-label={item.name} className="mb-1 block h-16 w-16 rounded-md bg-cover" style={{ backgroundImage: `url("${previews[item.name]}")` }} /> : null}
            {item.name} · {item.shared ? t("sharedFlag") : t("privateFlag")}
          </li>
        ))}
      </ul>
      <Label htmlFor="project-reference">{t("addReference")}</Label>
      <input id="project-reference" className="block max-w-full text-sm" type="file" accept="image/*" onChange={(event) => onFile(event.target.files?.[0])} />
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </section>
  );
}
