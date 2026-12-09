import { ColorSchemeIcon } from "./ColorSchemeIcon";
import { SquareButton } from "./SquareButton";
import { useColorScheme } from "./useColorScheme";

export default function DarkModeToggle() {
  const { colorScheme, toggleColorScheme } = useColorScheme();

  return (
    <SquareButton
      label="Toggle dark mode"
      onClick={toggleColorScheme}
      tooltipPlacement="left"
    >
      <ColorSchemeIcon colorScheme={colorScheme} className="w-6 h-6 stroke-current" />
    </SquareButton>
  );
}
