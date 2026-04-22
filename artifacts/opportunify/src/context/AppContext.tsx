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
  const [studentProfile, setStudentProfileState] = useState<StudentProfile | null>(null);
  const [searchResult, setSearchResultState] = useState<OpportunitiesResult | null>(null);

  useEffect(() => {
    let id = sessionStorage.getItem("opportunify_session_id");
    if (!id) {
      id = crypto.randomUUID();
      sessionStorage.setItem("opportunify_session_id", id);
    }
    setSessionId(id);

    try {
      const savedProfile = sessionStorage.getItem("opportunify_profile");
      if (savedProfile) setStudentProfileState(JSON.parse(savedProfile));

      const savedResult = sessionStorage.getItem("opportunify_result");
      if (savedResult) setSearchResultState(JSON.parse(savedResult));
    } catch {
      // Ignore parse errors from corrupt storage
    }
  }, []);

  const setStudentProfile = (profile: StudentProfile) => {
    setStudentProfileState(profile);
    sessionStorage.setItem("opportunify_profile", JSON.stringify(profile));
  };

  const setSearchResult = (result: OpportunitiesResult) => {
    setSearchResultState(result);
    sessionStorage.setItem("opportunify_result", JSON.stringify(result));
  };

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
