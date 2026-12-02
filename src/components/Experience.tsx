"use client";

import { useCallback, useState } from "react";
import { SmoothScroll } from "./SmoothScroll";
import { Loader } from "./Loader";
import { Nav } from "./Nav";
import { ForgeSequence } from "./ForgeSequence";
import { Merch } from "./Merch";
import { LoreBook } from "./lore/LoreBook";
import { BindCard } from "./BindCard";
import { Footer } from "./Footer";
import { DownloadModal } from "./DownloadModal";

export function Experience() {
  const [ready, setReady] = useState(false);
  const [download, setDownload] = useState(false);
  const closeDownload = useCallback(() => setDownload(false), []);
  return (
    <SmoothScroll>
      <Loader onDone={() => setReady(true)} />
      <Nav show={ready} onDownload={() => setDownload(true)} />
      <main>
        <ForgeSequence onDownload={() => setDownload(true)} />
        <LoreBook />
        <BindCard />
        <Merch />
      </main>
      <Footer />
      <DownloadModal open={download} onClose={closeDownload} restoreScroll={ready} />
    </SmoothScroll>
  );
}
