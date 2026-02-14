declare global {
  interface Navigator {
    connection?: {
      type?: string;
    };
  }

  interface Window {
    cordova?: unknown;
    FirebasePlugin?: {
      getToken: (success: (token: string) => void, error: (err: unknown) => void) => void;
      onMessageReceived: (success: (msg: unknown) => void, error: (err: unknown) => void) => void;
    };
  }
}

export {};