import { sprite } from "../data/icons";

export const GET = () => new Response(sprite(), { headers: { "Content-Type": "image/svg+xml" } });
