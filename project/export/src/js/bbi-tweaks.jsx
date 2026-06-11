/* BBI — Tweaks panel (visible only when Tweaks mode is on) */
const BBI_TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "accent": "#0094FF",
  "glow": 0.16,
  "cardRadius": 24,
  "formRadius": 32
}/*EDITMODE-END*/;

function BBITweaksApp() {
  const [t, setTweak] = useTweaks(BBI_TWEAK_DEFAULTS);

  React.useEffect(() => {
    const r = document.documentElement.style;
    r.setProperty("--brand", t.accent);
    // derive a lighter electric companion from the accent
    r.setProperty("--electric", t.accent === "#0094FF" ? "#00A8FF" : t.accent);
    r.setProperty("--glow-alpha", String(t.glow));
    r.setProperty("--radius-card", t.cardRadius + "px");
    r.setProperty("--radius-form", t.formRadius + "px");
    r.setProperty("--shadow-glow", `0 12px 40px -8px ${t.accent}73`);
  }, [t]);

  return (
    <TweaksPanel>
      <TweakSection label="Brand" />
      <TweakColor label="Accent blue" value={t.accent}
        options={["#0094FF", "#0072E5", "#00A8FF", "#1A5CFF"]}
        onChange={(v) => setTweak("accent", v)} />
      <TweakSlider label="Glow intensity" value={t.glow} min={0} max={0.35} step={0.01}
        onChange={(v) => setTweak("glow", v)} />
      <TweakSection label="Shape" />
      <TweakSlider label="Card radius" value={t.cardRadius} min={8} max={36} unit="px"
        onChange={(v) => setTweak("cardRadius", v)} />
      <TweakSlider label="Form radius" value={t.formRadius} min={12} max={44} unit="px"
        onChange={(v) => setTweak("formRadius", v)} />
    </TweaksPanel>
  );
}

(function mountBBITweaks() {
  const host = document.createElement("div");
  host.id = "bbi-tweaks-root";
  document.body.appendChild(host);
  ReactDOM.createRoot(host).render(<BBITweaksApp />);
})();
