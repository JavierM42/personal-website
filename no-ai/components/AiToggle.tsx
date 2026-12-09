import { useRouter } from "next/router";
import { useState } from "react";
import { navigateWithReveal } from "../../components/experience/crossSiteReveal";
import { usePreviewLens } from "../../components/experience/usePreviewLens";
import { ClaudeCodeLogo } from "./ClaudeCodeLogo";
import { SquareButton } from "./SquareButton";

/**
 * Switches from this pre-AI site to the same page on the current site.
 * While hovered, a blob previews that page; a click grows it in from there.
 */
export default function AiToggle() {
  const router = useRouter();
  const [isLeaving, setIsLeaving] = useState(false);
  const url = router.pathname.replace(/^\/no-ai/, "") || "/";
  const preview = usePreviewLens({ content: { kind: "page", url } });

  return (
    <>
      <SquareButton
        label="Switch to the latest version"
        tooltipPlacement="left"
        {...preview.handlers}
        onClick={(event) => {
          // Lift the ban line, then go to the page without the /no-ai prefix
          setIsLeaving(true);
          const button = event.currentTarget;
          const origin = preview.startSwitch(button);
          navigateWithReveal(
            url,
            () => (preview.isPreviewing ? preview.startSwitch(button) : origin),
            () => {
              // Back here from the browser's cache: as before the click
              setIsLeaving(false);
              preview.remove();
              preview.endSwitch();
            },
          );
        }}
      >
        {/* While previewing, the ban line already lifts */}
        <ClaudeCodeLogo
          banned={!isLeaving && !preview.isPreviewing}
          className="w-6 h-6"
        />
      </SquareButton>
      {preview.lens}
    </>
  );
}
