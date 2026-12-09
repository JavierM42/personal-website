import { useRouter } from "next/router";
import { useState } from "react";
import { ClaudeCodeLogo } from "./ClaudeCodeLogo";
import { SquareButton } from "./SquareButton";

/** Switches from this pre-AI site to the same page on the current site */
export default function AiToggle() {
  const router = useRouter();
  const [isLeaving, setIsLeaving] = useState(false);

  return (
    <SquareButton
      label="Switch to the AI version"
      tooltipPlacement="left"
      onClick={() => {
        // Lift the ban line, then go to the page without the /no-ai prefix
        setIsLeaving(true);
        router.push(router.pathname.replace(/^\/no-ai/, "") || "/");
      }}
    >
      <ClaudeCodeLogo banned={!isLeaving} className="w-6 h-6" />
    </SquareButton>
  );
}
