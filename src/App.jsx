import { useCallback, useState } from "react";
import { PanelProvider } from "./shell/panelManager/PanelContext.jsx";
import DesktopShell from "./shell/DesktopShell.jsx";
import BootScreen from "./shell/BootScreen.jsx";

const BOOT_KEY = "portfolio:boot-seen";

function readBootSeen() {
  try {
    return sessionStorage.getItem(BOOT_KEY) === "1";
  } catch {
    return false;
  }
}

/** Boot once per tab session, then hand over to the desktop (mounted underneath meanwhile). */
export default function App() {
  const [booted, setBooted] = useState(readBootSeen);

  const handleBootDone = useCallback(() => {
    try {
      sessionStorage.setItem(BOOT_KEY, "1");
    } catch {
      // Storage unavailable (private mode / disabled) — boot simply shows again next time.
    }
    setBooted(true);
  }, []);

  return (
    <PanelProvider>
      <DesktopShell booted={booted} />
      {!booted && <BootScreen onDone={handleBootDone} />}
    </PanelProvider>
  );
}
