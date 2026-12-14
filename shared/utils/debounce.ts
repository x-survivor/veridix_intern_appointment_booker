let timeoutId: ReturnType<typeof setTimeout> | undefined;

export const debounce = (
  query: string,
  delay: number = 500,
): Promise<string> => {
  return new Promise((resolve) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      resolve(query);
    }, delay);
  });
};
