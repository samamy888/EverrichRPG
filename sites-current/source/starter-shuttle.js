import {shuttleLogoData,shuttleWordmark} from './shuttle-logo.js';
import {coachBrandBlack} from './starter-coach-bus.js';
export function renderStarterShuttle(doc){
 const panel=doc.createElement('div');panel.className='starter-content starter-ride';
 // The artwork is fixed game scenery; no player-provided text enters SVG.
 panel.innerHTML=`<svg viewBox="0 0 360 150" aria-hidden="true">
 <rect width="360" height="150" rx="12" fill="#438ca1"/>
 <circle cx="274" cy="31" r="13" fill="#f1d6a4" opacity=".9"/>
 <g class="starter-coast-far"><path fill="#7cad9b" d="M-180 83l92-38 84 43 62-38 82 34 64-31 76 35 80-35 80 25v63h-620z"/></g>
 <g class="starter-coast-near"><path fill="#5b988d" d="M-180 99l72-19 83 22 111-42 86 51 111-45 111 24 75-25v85h-649z"/></g>
 <g class="starter-terminal">
  <path d="M162 112V65h154v47z" fill="#d7e3dc" stroke="#386172" stroke-width="2"/>
  <path d="M156 71l22-14h124l20 14z" fill="#f5e3bd"/>
  <path d="M172 79h134v24H172z" fill="#507b90"/>
  <path d="M192 79v24m21-24v24m23-24v24m23-24v24m23-24v24" stroke="#a8bfc2" stroke-width="2"/>
 </g>
 <path fill="#233f51" d="M0 113h360v37H0z"/>
 <path class="starter-lane-dashes" d="M-128 129h620" stroke="#cbb17c" stroke-width="2" stroke-dasharray="17 12"/>
 <g class="starter-ride-bus"><g class="starter-bus-chassis">
  <path d="M12 104V66q0-7 7-8h121q10 0 13 8l8 18q3 6 3 15v9h-22a9 9 0 0 0-18 0H62a9 9 0 0 0-18 0h-5a9 9 0 0 0-18 0h-5q-4 0-4-4z" fill="#f6f2ed" stroke="#242c38" stroke-width="2" stroke-linejoin="round"/>
  <path d="M17 66q0-3 4-3h117v20H17z" fill="#263845"/>
  <path d="M40 63v20m22-20v20m22-20v20m22-20v20m20-20v20" stroke="#1d2c36" stroke-width="1.7"/>
  <path d="M20 67h116" stroke="#517382" stroke-width="1.4"/>
  <path d="M144 64h5l9 20h-14z" fill="#263845"/>
  <rect x="16" y="83" width="116" height="18" rx=".6" fill="${coachBrandBlack}"/>
  <path d="M133 62v42h12V67m-8 29h3" stroke="#9fa7a8" stroke-width="1.1" fill="none"/>
  <g><title>${shuttleWordmark}</title><image x="58.5" y="83.65" width="31" height="16.53" href="${shuttleLogoData}" style="mix-blend-mode:screen"/></g>
  <path d="M155 93h8v5h-8z" fill="#fff0c5"/>
  <path d="M12 92h4v6h-4z" fill="#a42b44"/>
  <path d="M70 103v4m28-4v4m16-3h7" stroke="#c9c5c2" stroke-width="1"/>
  <path d="M153 77h6v4h-3" fill="#263845"/>
  </g>
  <g fill="#1d2228"><circle cx="30" cy="108" r="8"/><circle cx="53" cy="108" r="8"/><circle cx="133" cy="108" r="8"/></g>
  <g fill="#bec7ca"><circle cx="30" cy="108" r="3.5"/><circle cx="53" cy="108" r="3.5"/><circle cx="133" cy="108" r="3.5"/></g>
 </g></svg>`;
 const step=doc.createElement('p');step.className='starter-ride-caption';step.setAttribute('role','status');
 step.textContent='接駁車起步';panel.append(step);
 return {panel,step};
}
export const shuttleDurationMs=2450;
