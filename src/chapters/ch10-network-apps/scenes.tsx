import { lazy } from "react";
import { SceneViewport } from "../../engine/scenes3d";
import { SocketGateway2D } from "./scenes3d";

const LazySocketGateway3D = lazy(() =>
  import("./scenes3d").then((m) => ({ default: m.SocketGateway3D }))
);

export function Chapter10HeroScenes() {
  return (
    <SceneViewport
      title="SocketGateway3D — User-Space Apps ↔ Socket Boundary ↔ Kernel Transport"
      descriptionMy="User-space network apps မှ SOCK_STREAM/SOCK_DGRAM/AF_UNIX socket boundary နှင့် kernel transport/NIC အထိ အလွှာ ၄ ထပ်"
      render3D={() => <LazySocketGateway3D />}
      render2DFallback={() => <SocketGateway2D />}
    />
  );
}
