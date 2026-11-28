import { z } from "zod";

// Zod 4 probes `new Function` to compile faster, which the content policy forbids (no 'unsafe-eval').
z.config({ jitless: true });
