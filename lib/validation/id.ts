import "@/lib/validation/zod-config";
import { z } from "zod";
import "@/lib/validation/messages";
import { isDemoMode } from "@/lib/site";

const uuid = z.guid();

/** A database UUID. Demo mode also accepts the readable sample IDs (e.g. "mock-project-aeromesh"). */
export const idSchema = (message = "Invalid ID") =>
  z.string().refine((v) => uuid.safeParse(v).success || (isDemoMode && /^[a-z]+(-[a-z0-9]+)+$/.test(v)), message);
