"use client";

import { AnimatePresence, MotionConfig } from "framer-motion";
import { useState } from "react";
import { AmbientBackdrop } from "./AmbientBackdrop";
import { InvitationEnvelope } from "./InvitationEnvelope";
import { InvitationCard } from "./InvitationCard";
import type { InvitationRecipient } from "@/lib/types";

interface InvitationExperienceProps {
  recipient?: InvitationRecipient;
}

export function InvitationExperience({ recipient }: InvitationExperienceProps) {
  const [isOpened, setIsOpened] = useState(false);

  const handleOpen = () => {
    setIsOpened(true);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  const handleReplay = () => {
    setIsOpened(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-dvh w-full overflow-x-clip">
        <AmbientBackdrop />

        <AnimatePresence mode="wait">
          {!isOpened ? (
            <InvitationEnvelope
              key="envelope"
              onOpened={handleOpen}
              recipient={recipient}
            />
          ) : (
            <InvitationCard
              key="card"
              onReplay={handleReplay}
              recipient={recipient}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
