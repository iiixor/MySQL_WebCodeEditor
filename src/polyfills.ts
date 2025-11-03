// Polyfill for crypto.randomUUID in non-secure contexts (HTTP)

if (typeof crypto !== 'undefined' && !crypto.randomUUID) {
  // Use type assertion to bypass strict typing
  (crypto as any).randomUUID = function(): `${string}-${string}-${string}-${string}-${string}` {
    return '10000000-1000-4000-8000-100000000000'.replace(/[018]/g, (c) => {
      const char = Number(c);
      const random = crypto.getRandomValues(new Uint8Array(1))[0];
      return (char ^ (random & (15 >> (char / 4)))).toString(16);
    }) as `${string}-${string}-${string}-${string}-${string}`;
  };
}

export {};