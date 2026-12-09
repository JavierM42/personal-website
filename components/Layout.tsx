import { FC, ReactNode } from "react";
import { NavBar } from "./nav/NavBar";
import { DevNote } from "./home/dev_notes/DevNote";

type Props = {
  children: ReactNode;
  navbarContent: ReactNode;
};

const Layout: FC<Props> = ({ children, navbarContent }) => {
  return (
    <>
      <header>
        <NavBar>{navbarContent}</NavBar>
      </header>
      {children}
    </>
  );
};

export default Layout;
