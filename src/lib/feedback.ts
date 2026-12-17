import { toast } from "sonner";

export function notifySaved(message = "Saved") {
  toast.success(message);
}
