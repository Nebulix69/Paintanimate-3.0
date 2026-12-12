          for (const l of project.layers) {
            for (let i = 0; i < len; i++) {
              const src = l.cells[fg.startFrame + i];
              if (src && src.type === 'hold') l.cells[base + i] = { type: 'hold', canvas: null, thumbUrl: null };
              else if (src && src.canvas) {
                const nc = createCellCanvas(); nc.getContext('2d').drawImage(src.canvas, 0, 0);
                l.cells[base + i] = { type: 'draw', canvas: nc, thumbUrl: src.thumbUrl };
              }
            }
          }
          goToFrame(base);
        } else { state.rangeSelect = { start: fg.startFrame, end: fg.endFrame }; goToFrame(fg.startFrame); }
      });
      b.addEventListener('contextmenu', e => { e.preventDefault(); if (confirm(`Ungroup "${fg.name}"?`)) { project.frameGroups = project.frameGroups.filter(x => x.id !== fg.id); renderTimelineCells(); } });
      ruler.appendChild(b);
    });
    tlGrid.appendChild(ruler);

    const camRow = document.createElement('div'); camRow.className = 'tl-track cam-track';
    const camKeys = Object.keys(project.cameraKeyframes).map(Number).sort((a, b) => a - b);
    for (let i = 0; i < camKeys.length - 1; i++) {
      const a = camKeys[i], b = camKeys[i+1], bar = document.createElement('div');
      bar.className = 'tween-span-bar cam-span'; bar.style.left = (a*CELL_W+CELL_W/2+6)+'px'; bar.style.width = Math.max(8,(b-a)*CELL_W-12)+'px';
      const e = project.cameraKeyframes[a].easing; bar.textContent = e ? `${e.family}` : 'Ease';
      bar.addEventListener('click', ev => { ev.stopPropagation(); state.tweenTarget='camera'; openTab('tween'); goToFrame(a); });
      camRow.appendChild(bar);
    }
    for (let f = 0; f < project.frameCount; f++) {
      const c = document.createElement('div'); c.className = 'tl-cell' + (f===state.currentFrame?' current-col':'');
      if (project.cameraKeyframes[f]) c.innerHTML = '<div class="kf-diamond cam-kf"></div>';
      c.addEventListener('click', () => { state.tweenTarget='camera'; goToFrame(f); });
      camRow.appendChild(c);
    }
    tlGrid.appendChild(camRow);

    const sfxRow = document.createElement('div'); sfxRow.className = 'tl-track sfx-track';
    for (let f = 0; f < project.frameCount; f++) {
      const c = document.createElement('div'); c.className = 'tl-cell' + (f===state.currentFrame?' current-col':'');
      const clip = project.audioClips.find(x => x.startFrame === f);
      if (clip) c.innerHTML = `<div class="sfx-pill">${clip.name}</div>`;
      c.addEventListener('click', () => { goToFrame(f); switchScreen('audio'); });
      sfxRow.appendChild(c);
    }
    tlGrid.appendChild(sfxRow);

    [...project.layers].reverse().forEach(l => {
      const row = document.createElement('div'); row.className = 'tl-track layer-track';
      const lk = Object.keys(l.transformKeyframes).map(Number).sort((a, b) => a - b);
      for (let i = 0; i < lk.length - 1; i++) {
        const a = lk[i], b = lk[i+1], bar = document.createElement('div');
        bar.className = 'tween-span-bar layer-span'; bar.style.left = (a*CELL_W+CELL_W/2)+'px'; bar.style.width = ((b-a)*CELL_W)+'px';
        row.appendChild(bar);
      }
      for (let f = 0; f < project.frameCount; f++) {
        const c = document.createElement('div'); c.className = 'tl-cell' + (f===state.currentFrame?' current-col':'') + (f===state.currentFrame && l.id===state.activeLayerId?' active-cell':'');
        const cd = l.cells[f];
        if (cd && cd.type === 'hold') c.innerHTML = '<div class="cell-hold-pill">HOLD</div>';
        else if (cd && cd.type === 'draw' && cd.thumbUrl) c.innerHTML = `<div class="cell-thumb"><img src="${cd.thumbUrl}" alt="" /></div>`;
        else c.innerHTML = '<div class="cell-blank-dot"></div>';
        if