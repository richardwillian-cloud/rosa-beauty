import type { HoursGroup } from "@/lib/opening-hours";

/** Horários de atendimento. Sem dias configurados, mostra o horário padrão e orienta a confirmar pelo WhatsApp. */
export function Hours({ groups, extras = [], className = "" }: { groups: HoursGroup[]; extras?: string[]; className?: string }) {
  if (groups.length === 0) {
    return <p className={className}>Atendimento das 08:00 às 18:00 — confirme os dias pelo WhatsApp.</p>;
  }
  return (
    <div className={className}>
    <ul>
      {groups.map((g) => (
        <li key={g.label} className="flex flex-wrap justify-between gap-x-6 border-b border-line py-2 last:border-b-0">
          <span>{g.label}</span>
          <span className="text-ink-soft">{g.hours}</span>
        </li>
      ))}
    </ul>
    {extras.map((t) => (
      <p key={t} className="mt-3 text-[0.95rem] text-ink-soft">{t}</p>
    ))}
    </div>
  );
}
