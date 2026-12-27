import Image from "next/image";

// Stock food photos (Unsplash licence). TODO(owner): replace with top-down shots of Sanaya's own dishes.
const PLATES = ["penne", "chicken", "salad", "prawn", "beef", "rice", "bowl"];

/** The long table: a banana leaf across the whole screen, with plates sliding past like a buffet line. Decorative. */
export function LeafTable({ className }: { className: string }) {
  return (
    <div aria-hidden className={`leaf-table w-full overflow-x-clip [container-type:size] ${className}`}>
      <div className="flex h-full w-max animate-[table-slide_80s_linear_infinite] items-center [html:has([data-motion=off])_&]:[animation-play-state:paused]">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {PLATES.map((p, i) => (
              <div key={p} className="flex shrink-0 items-center">
                <span
                  className={`relative block size-[92cqh] shrink-0 overflow-hidden rounded-full border-[2.6cqh] border-paper bg-paper shadow-[0_2cqh_5cqh_rgba(6,25,16,.45)] ${
                    i % 2 ? "translate-y-[5cqh]" : "-translate-y-[7cqh]"
                  }`}
                >
                  <Image src={`/images/food/${p}.webp`} alt="" fill sizes="230px" quality={70} className="rounded-full object-cover" loading="eager" />
                </span>
                <Calamansi className={`mx-[5cqh] size-[20cqh] shrink-0 ${i % 2 ? "-translate-y-[22cqh] rotate-12" : "translate-y-[24cqh] -rotate-12"}`} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function Calamansi({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 60 44" className={className}>
      <ellipse cx="32" cy="26" rx="20" ry="17" fill="#0a2419" opacity=".3" />
      <circle cx="22" cy="21" r="18" fill="#5f9b2f" />
      <circle cx="22" cy="21" r="15.5" fill="#f7e9a8" />
      <circle cx="22" cy="21" r="14" fill="#f2a53a" />
      {[0, 45, 90, 135].map((a) => (
        <path key={a} d="M8 21H36" stroke="#f9d98f" strokeWidth="1.6" transform={`rotate(${a} 22 21)`} />
      ))}
      <circle cx="46" cy="28" r="12" fill="#6fae36" />
      <circle cx="42" cy="24" r="3" fill="#a8d66a" />
    </svg>
  );
}
