import {
  createContext,
  useCallback,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type PillChoice = boolean | null;

export interface HomePillChoiceContextValue {
  pillTaken: PillChoice;
  setPillTaken: (value: PillChoice) => void;
}

export const HomePillChoiceContext =
  createContext<HomePillChoiceContextValue | null>(null);

interface HomePillChoiceProviderProps {
  children: ReactNode;
}

export function HomePillChoiceProvider({
  children,
}: HomePillChoiceProviderProps) {
  const [pillTaken, setPillTakenState] = useState<PillChoice>(null);
  const setPillTaken = useCallback((value: PillChoice) => {
    setPillTakenState(value);
  }, []);
  const value = useMemo(
    () => ({ pillTaken, setPillTaken }),
    [pillTaken, setPillTaken],
  );
  return (
    <HomePillChoiceContext.Provider value={value}>
      {children}
    </HomePillChoiceContext.Provider>
  );
}
