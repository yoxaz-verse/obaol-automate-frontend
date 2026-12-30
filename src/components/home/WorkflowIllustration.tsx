import {
  FiArchive, FiArrowRight, FiBarChart2, FiCheck, FiClipboard, FiFileText,
  FiFilter, FiGlobe, FiMapPin, FiPackage, FiSearch, FiShield, FiTruck, FiUsers,
} from "react-icons/fi";
import type { IconType } from "react-icons";
import type { HeroStage } from "./HeroSectionServer";

const diagrams: Record<string, readonly [IconType, IconType, IconType]> = {
  discovery: [FiGlobe, FiSearch, FiClipboard],
  sampling: [FiPackage, FiFilter, FiCheck],
  coordination: [FiUsers, FiClipboard, FiCheck],
  documentation: [FiArchive, FiFileText, FiShield],
  inspection: [FiMapPin, FiSearch, FiClipboard],
  quality: [FiFilter, FiBarChart2, FiCheck],
  packaging: [FiArchive, FiPackage, FiShield],
  procurement: [FiPackage, FiClipboard, FiCheck],
  "transport-freight": [FiTruck, FiGlobe, FiMapPin],
  "buyer-approval": [FiTruck, FiPackage, FiCheck],
};

const palettes = {
  Plan: "from-[#20384e] to-[#123c47] text-[#a9efdf]",
  Verify: "from-[#342951] to-[#4c3772] text-[#e8d7ff]",
  Move: "from-[#462d24] to-[#743f24] text-[#ffdaa4]",
  Receive: "from-[#17392f] to-[#28553d] text-[#d0f4ae]",
} satisfies Record<HeroStage["phase"], string>;

export default function WorkflowIllustration({ stage }: { stage: HeroStage }) {
  const [Origin, Subject, Output] = diagrams[stage.id] ?? [FiPackage, FiClipboard, FiCheck];

  return (
    <div aria-hidden="true" className={`relative isolate flex h-40 items-center justify-center overflow-hidden bg-gradient-to-br ${palettes[stage.phase]}`}>
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_center,currentColor_1px,transparent_1px)] bg-[length:14px_14px] opacity-[0.15]" />
      <div className="absolute -z-10 size-52 rounded-full border border-current opacity-20" />
      <div className="absolute -z-10 size-36 rounded-full border border-current opacity-25" />
      <div className="flex items-center gap-2 sm:gap-3">
        <div className="flex size-10 items-center justify-center rounded-xl border border-white/30 bg-black/25"><Origin size={19} /></div>
        <FiArrowRight className="opacity-70" size={15} />
        <div className="flex size-20 items-center justify-center rounded-2xl border border-white/60 bg-black/35 shadow-xl"><Subject size={39} strokeWidth={1.45} /></div>
        <FiArrowRight className="opacity-70" size={15} />
        <div className="flex size-10 items-center justify-center rounded-xl border border-white/30 bg-black/25"><Output size={19} /></div>
      </div>
    </div>
  );
}
