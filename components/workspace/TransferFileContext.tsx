"use client";

import { createContext, useContext, useState } from "react";

interface TransferContextValue {
  pendingFiles: File[];
  setPendingFiles: (files: File[]) => void;
  consumePendingFiles: () => File[];
}

const TransferFileContext = createContext<TransferContextValue>({
  pendingFiles: [],
  setPendingFiles: () => {},
  consumePendingFiles: () => [],
});

export function TransferFileProvider({ children }: { children: React.ReactNode }) {
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);

  const consumePendingFiles = () => {
    const files = pendingFiles;
    if (files.length > 0) {
      setPendingFiles([]);
    }
    return files;
  };

  return (
    <TransferFileContext.Provider
      value={{ pendingFiles, setPendingFiles, consumePendingFiles }}
    >
      {children}
    </TransferFileContext.Provider>
  );
}

export function useTransferFiles() {
  return useContext(TransferFileContext);
}
