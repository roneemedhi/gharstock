import assert from "node:assert";
// WCAG AA contrast for the semantic text pairs used in both themes.
function lum(hex) {
  const c = hex.replace('#','').match(/../g).map((v) => { v = parseInt(v,16)/255;
    return v <= 0.03928 ? v/12.92 : Math.pow((v+0.055)/1.055, 2.4); });
  return 0.2126*c[0] + 0.7152*c[1] + 0.0722*c[2];
}
function ratio(a,b) { const x=lum(a), y=lum(b); return (Math.max(x,y)+0.05)/(Math.min(x,y)+0.05); }
const pairs = [
  ["#1d2419", "#faf7f0"], ["#1d2419", "#ffffff"],
  ["#4f5a49", "#faf7f0"], ["#4f5a49", "#ffffff"],
  ["#ffffff", "#256b2a"], ["#256b2a", "#ffffff"], ["#256b2a", "#faf7f0"],
  ["#a61c14", "#ffffff"], ["#8a4d00", "#ffffff"], ["#6b5500", "#ffffff"],
  ["#eef3ea", "#121711"], ["#eef3ea", "#1c241b"],
  ["#b7c4ae", "#121711"], ["#b7c4ae", "#1c241b"],
  ["#10240f", "#7bc47f"], ["#8fd694", "#1c241b"],
  ["#ffb4ab", "#1c241b"], ["#ffcc80", "#1c241b"], ["#ffe082", "#1c241b"]
];
for (const [fg,bg] of pairs) assert.ok(ratio(fg,bg) >= 4.5, `${fg} on ${bg} = ${ratio(fg,bg).toFixed(2)}`);
console.log("gharstock theme contrast tests passed");
