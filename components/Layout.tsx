import { FC, ReactNode, useState } from "react";
import { NavBar } from "./nav/NavBar";
import { NavSlotContext } from "./nav/NavSlot";

type Props = {
  children: ReactNode;
  navbarContent: ReactNode;
};

const Layout: FC<Props> = ({ children, navbarContent }) => {
  const [navSlot, setNavSlot] = useState<HTMLElement | null>(null);

  return (
    <NavSlotContext.Provider value={navSlot}>
      <header>
        <NavBar slotRef={setNavSlot}>{navbarContent}</NavBar>
      </header>
      {children}
    </NavSlotContext.Provider>
  );
};

export default Layout;
