import { z } from "zod";
import "@/lib/validation/messages";

// Zod 4 probes `new Function` to compile faster, which the content policy forbids (no 'unsafe-eval').
z.config({ jitless: true });
