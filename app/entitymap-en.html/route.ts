import { entityMapHtml } from "@/lib/entitymap/page";

export const dynamic = "force-static";

export function GET() {
  return entityMapHtml("en");
}
