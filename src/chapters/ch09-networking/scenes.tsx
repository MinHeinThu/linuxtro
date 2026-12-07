import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { NetworkStack2D } from "./scenes3d";

const LazyNetworkStack3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.NetworkStack3D }))
);

export function Chapter9HeroScenes() {
  return (
    <SceneViewport
      title="NetworkStack3D — TCP/IP 4-Layer Architecture"
      descriptionMy="Application, Transport (TCP/UDP), Internet (IP/Routing/Firewall), နှင့် Physical (Ethernet/MAC/ARP) အလွှာ ၄ ထပ်"
      render3D={() => <LazyNetworkStack3D />}
      render2DFallback={() => <NetworkStack2D />}
    />
  );
}
