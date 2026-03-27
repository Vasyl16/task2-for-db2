declare const process: {
  env: Record<string, string | undefined>;
};

// Central app config: read Expo public env variables in one place.
export const OPENROUTER_API_KEY =
  process.env.EXPO_PUBLIC_OPENROUTER_API_KEY ?? "";
