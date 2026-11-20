// Altimeter face + rolling counter (painted canvases), mounted on the cockpit panel as a standby instrument.
import { ctex } from "./paint";
export const altFace = () => ctex("ll_altface", 1024, 1024, (g) => {
  g.fillStyle = "#16181b"; g.beginPath(); g.arc(512, 512, 500, 0, 6.28); g.fill();
  g.fillStyle = "#f4f2ea"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = "bold 92px Arial";
  for (let i = 0; i < 10; i++) { const a = (i / 10) * 6.283 - Math.PI / 2; g.fillText(String(i), 512 + Math.cos(a) * 365, 512 + Math.sin(a) * 365); }
  g.strokeStyle = "#f4f2ea";
  for (let i = 0; i < 50; i++) { const a = (i / 50) * 6.283 - Math.PI / 2, l = i % 5 ? 30 : 60; g.lineWidth = i % 5 ? 6 : 12; g.beginPath(); g.moveTo(512 + Math.cos(a) * 470, 512 + Math.sin(a) * 470); g.lineTo(512 + Math.cos(a) * (470 - l), 512 + Math.sin(a) * (470 - l)); g.stroke(); }
  g.font = "bold 44px Arial"; g.fillStyle = "#cfd3d6"; g.fillText("ALT", 512, 420); g.fillText("FEET", 512, 790);
  // counter window
  g.fillStyle = "#050505"; g.fillRect(332, 250, 360, 120); g.strokeStyle = "#8a8f96"; g.lineWidth = 8; g.strokeRect(332, 250, 360, 120);
});
export const altDigits = (ft: number) => ctex("ll_altdig" + ft, 512, 160, (g) => {
  g.fillStyle = "#050505"; g.fillRect(0, 0, 512, 160);
  g.fillStyle = "#ffffff"; g.font = "bold 128px Arial"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(ft.toLocaleString("en-US"), 256, 86);
});
