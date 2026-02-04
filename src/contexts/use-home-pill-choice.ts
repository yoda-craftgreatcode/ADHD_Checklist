import { useContext } from "react";
import { HomePillChoiceContext } from "./home-pill-choice";

export function useHomePillChoice() {
  const ctx = useContext(HomePillChoiceContext);
  if (ctx == null) {
    throw new Error(
      "useHomePillChoice must be used within a HomePillChoiceProvider",
    );
  }
  return {
    pillTaken: ctx.pillTaken,
    setPillChoice: ctx.setPillTaken,
  };
}
