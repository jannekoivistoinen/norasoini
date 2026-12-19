import { entityMapJson } from "@/lib/entitymap/page";

export const dynamic = "force-static";

export function GET() {
  return entityMapJson("en");
}
