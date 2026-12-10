import { FC, ReactNode, useState } from "react";
import { NavBar } from "./nav/NavBar";
import { NavSlotContext } from "./nav/NavSlot";
import { PenFilters } from "./PenFilters";
import { SpaceScene } from "./SpaceScene";
import { TitleBlock } from "./TitleBlock";

type Props = {
  children: ReactNode;
  navbarContent: ReactNode;
  /** The phone's menu, at the bar's left */
  navbarMenu?: ReactNode;
  /** The blueprint theme's title block; posts' slides want the corner */
  hasTitleBlock?: boolean;
};

const Layout: FC<Props> = ({
  children,
  navbarContent,
  navbarMenu,
  hasTitleBlock = true,
}) => {
  const [navSlot, setNavSlot] = useState<HTMLElement | null>(null);

  return (
    <NavSlotContext.Provider value={navSlot}>
      <SpaceScene />
      <header>
        <NavBar slotRef={setNavSlot} menu={navbarMenu}>
          {navbarContent}
        </NavBar>
      </header>
      {children}
      {hasTitleBlock && <TitleBlock />}
      <PenFilters />
    </NavSlotContext.Provider>
  );
};

export default Layout;
