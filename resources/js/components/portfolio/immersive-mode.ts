import { createContext, useContext } from 'react';
export const ImmersiveModeContext = createContext(true);
export const useImmersiveMode = () => useContext(ImmersiveModeContext);
