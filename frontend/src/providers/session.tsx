"use client";
import { createContext, useContext } from "react";
import type { Me } from "@/types/api";

export const SessionContext = createContext<{ me: Me; setMe: (me: Me) => void }>(null!);
export const useSession = () => useContext(SessionContext);
