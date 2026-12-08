import { useCallback, useRef, useState } from "react";

export default function useSubmitLock() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const lockRef = useRef(false);

  const run = useCallback(async (fn) => {
    if (lockRef.current) return undefined;

    lockRef.current = true;
    setIsSubmitting(true);

    try {
      return await fn();
    } finally {
      lockRef.current = false;
      setIsSubmitting(false);
    }
  }, []);

  return { isSubmitting, run };
}

