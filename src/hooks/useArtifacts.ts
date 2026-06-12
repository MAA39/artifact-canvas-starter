import { useMemo } from "react";
import type { Artifact, CreateArtifactInput } from "../lib/artifactTypes";
import { createArtifact } from "../lib/artifactTypes";
import { createInitialArtifacts } from "../lib/sampleData";
import { useLocalStorage } from "./useLocalStorage";

const STORAGE_KEY = "artifact-canvas-starter.artifacts.v1";

export function useArtifacts(activeSessionId: string) {
  const [artifacts, setArtifacts] = useLocalStorage<Artifact[]>(STORAGE_KEY, createInitialArtifacts());

  const sessionArtifacts = useMemo(
    () => artifacts.filter((artifact) => artifact.sessionId === activeSessionId),
    [artifacts, activeSessionId],
  );

  function addArtifact(input: CreateArtifactInput) {
    const artifact = createArtifact(input);
    setArtifacts((prev) => [artifact, ...prev]);
    return artifact;
  }

  function removeArtifact(id: string) {
    setArtifacts((prev) => prev.filter((artifact) => artifact.id !== id));
  }

  function clearAllArtifacts() {
    setArtifacts([]);
  }

  return {
    artifacts,
    sessionArtifacts,
    addArtifact,
    removeArtifact,
    clearAllArtifacts,
  };
}
