// The /admin page shell gets the same Access JWT check as the API, so it 403s for the public.
export { onRequest } from "../api/admin/_middleware.js";
