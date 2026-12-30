import Image from "next/image";
import { chicagoNow } from "@/lib/hours";
import { cn } from "@/lib/cn";

/**
 * Costume files from design-system/assets/hopman-seasonal-v2, untouched.
 * `box` is each file's viewBox; hats vary in size, so we scale by the beard.
 */
const COSTUMES = {
  "hopman-cinco-de-mayo": [-110, -190, 754.077, 1085.833],
  "hopman-deer-season": [0, -190, 534.077, 1085.833],
  "hopman-fall-pumpkin": [0, -190, 534.077, 1085.833],
  "hopman-new-years": [0, -190, 534.077, 1085.833],
  "hopman-oktoberfest-antlers": [-320, -290, 1190, 1186.0],
  "hopman-santa": [-16, -190, 566, 1085.833],
  "hopman-st-patricks": [0, -190, 534.077, 1085.833],
  "hopman-straw-boater": [0, -190, 534.077, 1085.833],
  "hopman-thanksgiving": [0, -190, 534.077, 1085.833],
  "hopman-uncle-sam": [0, -170, 534.077, 1065.833],
  "hopman-valentines": [0, -190, 534.077, 1085.833],
  "hopman-winter": [0, -190, 534.077, 1085.833],
  "hopman-witch": [0, -190, 534.077, 1085.833],
  "hopman": [0, 0, 534.077, 895.833],
} as const;
type Costume = keyof typeof COSTUMES;

const BEARD_WIDTH = 534;

/** First match wins. Dates are inclusive month*100+day, Wisconsin time. */
const CALENDAR: [from: number, to: number, costume: Costume][] = [
  [101, 102, "hopman-new-years"],
  [103, 209, "hopman-winter"],
  [210, 214, "hopman-valentines"],
  [310, 317, "hopman-st-patricks"],
  [501, 505, "hopman-cinco-de-mayo"],
  [701, 704, "hopman-uncle-sam"],
  [601, 831, "hopman-straw-boater"],
  [915, 1007, "hopman-oktoberfest-antlers"],
  [1008, 1019, "hopman-fall-pumpkin"],
  [1020, 1031, "hopman-witch"],
  [1110, 1119, "hopman-deer-season"],
  [1120, 1130, "hopman-thanksgiving"],
  [1201, 1226, "hopman-santa"],
  [1227, 1231, "hopman-new-years"],
];

function costumeFor(date: Date): Costume {
  const day = (date.getMonth() + 1) * 100 + date.getDate();
  return CALENDAR.find(([from, to]) => day >= from && day <= to)?.[2] ?? "hopman";
}

/** Hop Man, dressed for the season. Size him with a width class: it sets the beard's width. */
export default function HopMan({ className }: { className?: string }) {
  const costume = costumeFor(chicagoNow());
  const [x, , width, height] = COSTUMES[costume];
  return (
    <div className={cn("pointer-events-none", className)} aria-hidden="true">
      <Image
        src={`/hopman/${costume}.svg`}
        alt=""
        width={Math.round(width)}
        height={Math.round(height)}
        className="h-auto max-w-none"
        style={{
          width: `${(width / BEARD_WIDTH) * 100}%`,
          marginLeft: `${(x / BEARD_WIDTH) * 100}%`,
        }}
      />
    </div>
  );
}
