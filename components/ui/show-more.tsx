"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";

/** Reveals a long list a page at a time. */
export function useShowMore<T>(items: T[], size = 20) {
  const [count, setCount] = React.useState(size);
  const left = items.length - count;
  const more =
    left > 0 ? (
      <div className="flex justify-center pt-3">
        <Button size="sm" variant="secondary" onClick={() => setCount((c) => c + size)}>
          Show {Math.min(size, left)} more
        </Button>
      </div>
    ) : null;
  return { visible: items.slice(0, count), more };
}
