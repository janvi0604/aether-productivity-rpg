import { useState, useEffect } from 'react';

/**
 * Custom hook that delays updating a value until after `delay` ms
 * have elapsed since the last change. Used for search inputs & API queries.
 */
export const useDebounce = (value, delay = 350) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timerId);
  }, [value, delay]);

  return debouncedValue;
};

export default useDebounce;
