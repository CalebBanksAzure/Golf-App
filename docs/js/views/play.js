import {PARS} from '../clubs.js';
import {S,hole,course,walking} from '../state.js';
import {grouped,mine} from '../live.js';
import {groupRow} from './group.js';
// Across from the reset button: how far you are from this hole's tee
const DRIVE='<button class="drive" data-a="drive" aria-label="Distance from the tee to where you are" aria-pressed="false"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M17 2 10.5 18H6a2.5 2.5 0 0 1 0-5l6 1M18 18.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 1 0 0-3z"/></svg></button><div id="drive" class="drive-out" role="status" hidden></div>';
// Under the club button, level with the map switch
const CAMERA='<button class="tracer-btn" data-a="camera" aria-label="Film a shot and trace the ball"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 7h4l2-3h6l2 3h4v13H3zM12 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z"/></svg></button>';
export function playView(){
  const h=hole(), w=walking(), n=mine()[S.hole]??h.par;
  const unsure=!PARS[course().name]&&course().holes.every(x=>x.par===4);
  return `<section class="map glass">${h.tee&&h.middle?'<canvas id="map" role="img" aria-label="Map of this hole. Tap to set a lay-up point"></canvas><div class="zoom"><button data-z="in" aria-label="Zoom in">+</button><button data-z="out" aria-label="Zoom out">−</button><button data-z="reset" aria-label="Reset the view">⟲</button><button data-z="style" aria-label="Switch between drawn map and satellite">◐</button></div>'+(w?'':DRIVE)+CAMERA+'<small class="credit">Imagery © Esri · Map © OpenStreetMap</small>':'<div class="nomap"><p>No map for this hole yet. Set its tee and middle of the green.</p><button data-v="setup">Set up this hole</button></div>'}
      ${w?'<div class="yards"><div class="main">Next tee<b id="mid">–</b>metres</div></div>':'<div class="yards"><div>Back<b id="back">–</b></div><div class="main">Middle<b id="mid">–</b>metres</div><div>Front<b id="front">–</b></div></div>'}
      ${w?'<button id="arrow" class="tee-arrow waiting" data-a="compass"><i><svg viewBox="0 0 64 72" aria-hidden="true"><path class="lit" d="M32 1 10 69 32 53Z"/><path class="shade" d="M32 1 54 69 32 53Z"/><path class="edge" d="M32 1 54 69 32 53 10 69Z"/></svg></i><span role="status">Tap for compass</span></button>':''}
      <div id="gps" class="gps" role="status"></div>
      ${w?'':'<button class="link" data-a="report">Distance looks wrong</button>'}</section>
    <section class="dock glass">
      <div class="holebar"><button data-a="prev" aria-label="Previous hole">‹</button><div><h2>Hole ${S.hole+1}</h2><p class="unit">Par ${h.par}${unsure?' (not confirmed)':''}</p></div><button data-a="nxt" aria-label="Next hole">›</button></div>
      ${grouped()?groupRow():''}
      <div class="stepper"><button data-a="minus" aria-label="One less">−</button><div><div class="score">${n}</div><p class="unit">strokes</p></div><button data-a="plus" aria-label="One more">+</button>
        ${w?'<button class="primary" data-a="arrived">Switch to hole</button>':'<button class="primary" data-a="save">Save &amp; next</button>'}</div></section>`;
}
