import type { ReactNode } from "react";

export interface TabContainerProps {
  id: string;
  label: string;
  headerActions?: ReactNode;
  children: ReactNode;
}

export default function TabContainer({ children }: TabContainerProps) {
  return <>{children}</>;
}
