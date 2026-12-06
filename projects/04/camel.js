(() => {
"use strict";
const C=window.KVIS04;
// Presentation only: the old renderer remains the source for both summaries and meme mode.
function render(host, packing, kit, meme) {
  C.journey.renderPacking(host, packing);
  if (meme) return;
  const template=document.getElementById("grounded-camel-template");
  const figure=template.content.firstElementChild.cloneNode(true);
  const visible={water:packing.parts[1].units>0,dates:kit!=="plain",cloth:kit==="trade"||kit==="heavy",heavy:kit==="heavy",forage:packing.parts[3].units>0};
  for (const [cargo,show] of Object.entries(visible)) {
    // SVGElement has no HTMLElement.hidden property.
    figure.querySelector('[data-cargo="'+cargo+'"]').toggleAttribute("hidden", !show);
  }
  host.querySelector(".sr4-pack-camel").replaceWith(figure);
}
C.camel={render};
})();
