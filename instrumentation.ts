import type { Instrumentation } from "next";
import { errorRecord } from "@/lib/error-record";

export const onRequestError: Instrumentation.onRequestError = (error, request, context) => {
  console.error(JSON.stringify(errorRecord(error, request, context)));
};
