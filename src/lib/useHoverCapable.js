import { useEffect, useState } from "react";

// Efeitos que dependem de hover só fazem sentido em dispositivos com ponteiro fino.
export function useHoverCapable() {
  const [capable, setCapable] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(hover: hover) and (pointer: fine)");
    setCapable(query.matches);
    const onChange = (event) => setCapable(event.matches);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  return capable;
}

export default useHoverCapable;