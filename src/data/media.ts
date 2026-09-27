export type SceneName = "unknown" | "arrival" | "places" | "food" | "views";
// Add a local MP4 path only after the generated clip has been delivered.
export const sceneVideos: Partial<Record<SceneName, string>> = {};
