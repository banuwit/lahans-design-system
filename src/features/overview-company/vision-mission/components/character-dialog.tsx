import type { CSSProperties } from "react";
import Image from "next/image";
import {
  BicepsFlexedIcon,
  CheckIcon,
  HandshakeIcon,
  LightbulbIcon,
  type LucideIcon,
  RouteIcon,
  SearchIcon,
  StarIcon,
  TargetIcon,
  ZapIcon,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import type { StrengthIcon, ValueCharacter } from "../types/vision-mission";

const strengthIcons: Record<StrengthIcon, LucideIcon> = {
  star: StarIcon,
  target: TargetIcon,
  handshake: HandshakeIcon,
  bolt: ZapIcon,
  bulb: LightbulbIcon,
  zigzag: RouteIcon,
  fist: BicepsFlexedIcon,
};

const sectionTitleClassName =
  "text-xs font-semibold tracking-widest text-(--value-text) uppercase";

/** "TIMMY" → "Timmy". */
function toTitleCase(name: string) {
  return name.charAt(0) + name.slice(1).toLowerCase();
}

/**
 * Portrait tile of a value character that opens its dossier: quote, bio,
 * what the value means, and the character's strengths.
 */
export function CharacterDialog({ character }: { character: ValueCharacter }) {
  const displayName = toTitleCase(character.name);
  const facts = [
    { label: "Usia", value: character.age },
    { label: "MBTI", value: character.mbti },
    { label: "Role", value: character.role },
    { label: "Nilai Utama", value: character.value },
  ];
  // --value-text keeps the identity color readable on both themes.
  const colorStyle = {
    "--value-color": character.color,
    "--value-text": `color-mix(in oklch, ${character.color}, var(--foreground) 35%)`,
  } as CSSProperties;

  return (
    <Dialog>
      <DialogTrigger
        render={
          <button
            type="button"
            aria-label={`View dossier of ${displayName}`}
            className="group/character relative block aspect-[695/1000] w-full overflow-hidden rounded-xl text-left outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
          />
        }
      >
        <Image
          src={character.image}
          alt=""
          fill
          sizes="(min-width: 1280px) 18vw, (min-width: 640px) 30vw, 50vw"
          className="object-cover transition-transform duration-500 group-hover/character:scale-105 motion-reduce:transition-none"
        />
        <span
          aria-hidden
          className="absolute inset-0 bg-linear-to-t from-black/75 to-transparent to-55%"
        />
        <span
          aria-hidden
          className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-full bg-white/90 text-neutral-900 shadow-sm"
        >
          <SearchIcon className="size-4" />
        </span>
        <span className="absolute inset-x-3 bottom-3 flex flex-col text-white">
          <span className="font-heading text-lg leading-tight font-semibold tracking-wide">
            {character.name}
          </span>
          <span className="text-xs text-white/80">{character.value}</span>
        </span>
      </DialogTrigger>

      <DialogContent
        style={colorStyle}
        className="flex max-h-[calc(100dvh-2rem)] flex-col gap-0 overflow-y-auto p-0 sm:max-w-3xl sm:flex-row sm:overflow-hidden"
      >
        <div className="relative aspect-video shrink-0 bg-(--value-color) sm:aspect-auto sm:w-60">
          <Image
            src={character.image}
            alt={displayName}
            fill
            sizes="(min-width: 640px) 15rem, 100vw"
            className="object-cover object-top"
          />
          <span className="absolute bottom-3 left-3 rounded-full bg-(--value-color) px-2.5 py-1 text-xs font-semibold tracking-wide text-white uppercase">
            {character.value}
          </span>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-4 p-5 sm:overflow-y-auto sm:p-6">
          <div className="flex flex-col gap-1">
            <p className="text-xs font-medium tracking-widest text-muted-foreground uppercase">
              Lahans · TEKAD
            </p>
            <DialogTitle className="text-3xl font-semibold tracking-tight text-(--value-text)">
              {character.name}
            </DialogTitle>
            <DialogDescription className="font-medium">
              {character.role}
            </DialogDescription>
          </div>

          <blockquote className="border-l-4 border-(--value-color) pl-3 text-sm leading-relaxed font-medium italic">
            “{character.quote}”
          </blockquote>

          <dl className="grid grid-cols-2 gap-2">
            {facts.map((fact) => (
              <div
                key={fact.label}
                className="flex flex-col gap-0.5 rounded-lg border bg-muted/30 px-3 py-2"
              >
                <dt className="text-xs text-muted-foreground">{fact.label}</dt>
                <dd className="text-sm font-medium">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <section className="flex flex-col gap-2">
            <h3 className={sectionTitleClassName}>
              {character.definitionTitle}
            </h3>
            <ul className="flex flex-col gap-1.5">
              {character.definition.map((item) => (
                <li key={item} className="flex gap-2 text-sm leading-relaxed">
                  <CheckIcon
                    aria-hidden
                    className="mt-0.5 size-4 shrink-0 text-(--value-text)"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </section>

          <section className="flex flex-col gap-2">
            <h3 className={sectionTitleClassName}>Kekuatan {displayName}</h3>
            <ul className="grid gap-2 sm:grid-cols-2">
              {character.strengths.map((strength) => {
                const Icon = strengthIcons[strength.icon];
                return (
                  <li key={strength.title} className="flex gap-2.5">
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-(--value-color)/10 text-(--value-text)">
                      <Icon aria-hidden className="size-4" />
                    </span>
                    <span className="flex flex-col">
                      <span className="text-sm font-medium">
                        {strength.title}
                      </span>
                      <span className="text-xs leading-relaxed text-muted-foreground">
                        {strength.description}
                      </span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>

          <footer className="flex flex-col gap-1 border-t pt-3">
            <p className="text-sm font-semibold text-(--value-text) italic">
              “{character.footerQuote}”
            </p>
            <p className="text-xs text-muted-foreground">
              <span className="font-semibold tracking-wide uppercase">
                Fun fact
              </span>{" "}
              — {character.funFact}
            </p>
          </footer>
        </div>
      </DialogContent>
    </Dialog>
  );
}
