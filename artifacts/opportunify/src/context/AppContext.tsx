import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { StudentProfile, OpportunitiesResult } from "@workspace/api-client-react/src/generated/api.schemas";

interface AppState {
  sessionId: string;
  studentProfile: StudentProfile | null;
  setStudentProfile: (profile: StudentProfile) => void;
  searchResult: OpportunitiesResult | null;
  setSearchResult: (result: OpportunitiesResult) => void;
}

const AppContext = createContext<AppState | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [sessionId, setSessionId] = useState<string>("");
  const [studentProfile, setStudentProfile] = useState<StudentProfile | null>(null);
  const [searchResult, setSearchResult] = useState<OpportunitiesResult | null>(null);

  useEffect(() => {
    let id = sessionStorage.getItem("opportunify_session_id");
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem("opportunify_session_id", id);
    }
    setSessionId(id);
  }, []);

  return (
    <AppContext.Provider
      value={{
        sessionId,
        studentProfile,
        setStudentProfile,
        searchResult,
        setSearchResult,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useAppContext() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
