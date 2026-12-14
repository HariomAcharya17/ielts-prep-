/** Link to a word's dictionary page. Shared by server and client components. */
export const wordHref = (w: string) => `/dictionary/${encodeURIComponent(w.trim().toLowerCase())}`;
