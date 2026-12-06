import "server-only";
import { serviceClient } from "@/server/supabase";
import { getPublicServices, type PublicService } from "@/server/catalog";
import { STATIC_OPENING_HOURS, STATIC_SPECIAL_HOURS } from "@/content/services";
import { describeExtraOpenings, groupOpeningHours, type HoursGroup } from "@/lib/opening-hours";

export type { HoursGroup };

/** Serviços para o site. Nunca lança: sem banco, usa a lista da vitrine. */
export async function loadServices(): Promise<{ services: PublicService[]; failed: boolean }> {
  const { services, fromDatabase } = await getPublicServices();
  return { services, failed: !fromDatabase };
}

/** Dias abertos do painel. Sem banco (não configurado ou fora do ar), usa o funcionamento informado pelas proprietárias. */
export async function loadOpeningHours(): Promise<HoursGroup[]> {
  try {
    const { data, error } = await serviceClient()
      .from("opening_hours")
      .select("weekday, is_open, open_time, close_time");
    if (error) throw new Error(error.message);
    return groupOpeningHours(data ?? []);
  } catch {
    return groupOpeningHours(STATIC_OPENING_HOURS);
  }
}

/** Avisos de abertura extra para a página de contato. Nunca derruba a página. */
export async function loadExtraOpenings(): Promise<string[]> {
  try {
    const db = serviceClient();
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
    const [sp, wk] = await Promise.all([
      db.from("special_hours").select("day, is_open").eq("is_open", true).gte("day", today.slice(0, 8) + "01"),
      db.from("opening_hours").select("weekday, is_open"),
    ]);
    if (sp.error || wk.error) throw new Error("falha ao ler o funcionamento");
    return describeExtraOpenings(sp.data ?? [], wk.data ?? [], today);
  } catch {
    const today = new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
    return describeExtraOpenings(STATIC_SPECIAL_HOURS, STATIC_OPENING_HOURS, today);
  }
}

export type ServiceGroup = { slug: string; name: string; services: PublicService[] };

/** Agrupa por categoria (ordem de primeira aparição). Serviços sem categoria vão para "Outros serviços". */
export function groupServices(services: PublicService[]): ServiceGroup[] {
  const map = new Map<string, ServiceGroup>();
  for (const s of services) {
    const slug = s.category?.slug ?? "outros";
    const name = s.category?.name ?? "Outros serviços";
    let g = map.get(slug);
    if (!g) {
      g = { slug, name, services: [] };
      map.set(slug, g);
    }
    g.services.push(s);
  }
  const groups = [...map.values()];
  // "Outros serviços" sempre por último.
  return groups.sort((a, b) => Number(a.slug === "outros") - Number(b.slug === "outros"));
}
