import { createContext, useContext, useLayoutEffect } from "react";
export const SimContext = createContext(null);
export const useSim = () => useContext(SimContext);
export function useGatherPart(ref, card, colour) {
    const sim = useSim();
    useLayoutEffect(() => {
        const part = { ref, card, colour };
        sim.gatherParts.push(part);
        return () => { sim.gatherParts = sim.gatherParts.filter((p) => p !== part); };
    }, [sim]);
}
