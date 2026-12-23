(function initTerminalCanvas() {
  const terminalCanvas = document.getElementById('stableCanvas');
  if (!terminalCanvas) return;
  const tctx = terminalCanvas.getContext('2d');

  const width = 380;
  const height = 130;
  const dpr = window.devicePixelRatio || 1;
  terminalCanvas.width = width * dpr;
  terminalCanvas.height = height * dpr;
  terminalCanvas.style.width = `${width}px`;
  terminalCanvas.style.height = `${height}px`;
  tctx.scale(dpr, dpr);

  let frame = 0;

  function drawRoundedRect(x, y, w, h, r) {
    tctx.beginPath();
    tctx.moveTo(x + r, y);
    tctx.lineTo(x + w - r, y);
    tctx.quadraticCurveTo(x + w, y, x + w, y + r);
    tctx.lineTo(x + w, y + h - r);
    tctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    tctx.lineTo(x + r, y + h);
    tctx.quadraticCurveTo(x, y + h, x, y + h - r);
    tctx.lineTo(x, y + r);
    tctx.quadraticCurveTo(x, y, x + r, y);
    tctx.closePath();
  }

  function render() {
    frame++;
    const state = window.stableState;
    const isExperimental = Boolean(window.experimentalMode);

    const isStable = state === 1;
    const isUnstable = state === 2;
    const isDisabled = state === 0;
    const isAwaiting = state === null;
    const isUncalled = state === undefined;
    const isInactive = isDisabled || isUncalled;

    const theme = isStable
      ? {
          label: 'STABLE',
          sub: 'SYS.NOMINAL // 0x01',
          primary: '#00f5a0',
          glow: 'rgba(0, 245, 160, 0.35)',
          bgTint: 'rgba(0, 245, 160, 0.04)',
          border: 'rgba(0, 245, 160, 0.3)'
        }
      : isUnstable
      ? {
          label: 'UNSTABLE',
          sub: 'ERR.VOLATILE // 0x02',
          primary: '#ff3b5c',
          glow: 'rgba(255, 59, 92, 0.45)',
          bgTint: 'rgba(255, 59, 92, 0.06)',
          border: 'rgba(255, 59, 92, 0.4)'
        }
      : isDisabled
      ? {
          label: 'DISABLED',
          sub: 'SYS.OFFLINE // 0x00',
          primary: '#484f58',
          glow: 'rgba(72, 79, 88, 0)',
          bgTint: 'rgba(72, 79, 88, 0.02)',
          border: 'rgba(72, 79, 88, 0.2)'
        }
      : isAwaiting
      ? {
          label: 'AWAITING',
          sub: 'SIG.PENDING // NULL',
          primary: '#f0b429',
          glow: 'rgba(240, 180, 41, 0.3)',
          bgTint: 'rgba(240, 180, 41, 0.04)',
          border: 'rgba(240, 180, 41, 0.3)'
        }
      : isUncalled
      ? {
          label: 'UNINITIALIZED',
          sub: 'NOT YET CALLED // UNDEF',
          primary: '#6e7681',
          glow: 'rgba(110, 118, 129, 0)',
          bgTint: 'rgba(110, 118, 129, 0.02)',
          border: 'rgba(110, 118, 129, 0.25)'
        }
      : {
          label: 'UNKNOWN',
          sub: 'ERR.INVALID_STATE',
          primary: '#8b949e',
          glow: 'rgba(139, 148, 158, 0.2)',
          bgTint: 'rgba(139, 148, 158, 0.03)',
          border: 'rgba(139, 148, 158, 0.25)'
        };

    const expGlitchBurst = isExperimental && Math.random() > 0.82;

    tctx.clearRect(0, 0, width, height);

    drawRoundedRect(1, 1, width - 2, height - 2, 10);
    tctx.fillStyle = '#0d1117';
    tctx.fill();
    tctx.fillStyle = theme.bgTint;
    tctx.fill();
    tctx.lineWidth = 1.5;
    tctx.strokeStyle = expGlitchBurst
      ? 'rgba(188, 140, 255, 0.7)'
      : isExperimental
      ? 'rgba(188, 140, 255, 0.35)'
      : theme.border;
    tctx.stroke();

    tctx.save();
    drawRoundedRect(1, 1, width - 2, height - 2, 10);
    tctx.clip();

    tctx.fillStyle = '#161b22';
    tctx.fillRect(0, 0, width, 28);
    tctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    tctx.fillRect(0, 28, width, 1);

    const dots = isInactive
      ? ['#30363d', '#30363d', '#30363d']
      : ['#ff5f56', '#ffbd2e', '#27c93f'];
    dots.forEach((color, i) => {
      tctx.beginPath();
      tctx.arc(16 + i * 14, 14, 4, 0, Math.PI * 2);
      tctx.fillStyle = color;
      tctx.fill();
    });

    tctx.font = '600 11px "SF Mono", "Fira Code", Consolas, monospace';
    tctx.textAlign = 'right';
    tctx.textBaseline = 'middle';

    if (isExperimental) {
      const headerText = expGlitchBurst && Math.random() > 0.5
        ? 'EXP // EXP3R1M3NT4L_M0D3'
        : 'EXP // EXPERIMENTAL MODE';
      const headerJitterX = expGlitchBurst ? (Math.random() - 0.5) * 4 : 0;

      if (expGlitchBurst) {
        tctx.fillStyle = 'rgba(0, 240, 255, 0.75)';
        tctx.fillText(headerText, width - 14 + headerJitterX - 2, 14);
        tctx.fillStyle = 'rgba(255, 0, 128, 0.75)';
        tctx.fillText(headerText, width - 14 + headerJitterX + 2, 14);
      }

      tctx.fillStyle = '#d2a8ff';
      tctx.fillText(headerText, width - 14 + headerJitterX, 14);
    } else {
      tctx.fillStyle = '#8b949e';
      tctx.fillText('TERM // STATUS_MON', width - 14, 14);
    }

    tctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    for (let y = 30; y < height; y += 4) {
      tctx.fillRect(0, y, width, 1.5);
    }

    if (!isInactive) {
      const pulseSpeed = isUnstable ? 0.18 : isAwaiting ? 0.1 : 0.06;
      const pulse = (Math.sin(frame * pulseSpeed) + 1) / 2;

      tctx.beginPath();
      tctx.arc(34, 72, 7 + pulse * 5, 0, Math.PI * 2);
      tctx.fillStyle = theme.glow;
      tctx.fill();
    }

    tctx.beginPath();
    tctx.arc(34, 72, 5.5, 0, Math.PI * 2);
    tctx.fillStyle = theme.primary;
    tctx.fill();

    let offsetX = 0;
    let offsetY = 0;
    if ((isUnstable && Math.random() > 0.85) || expGlitchBurst) {
      const intensity = expGlitchBurst ? 7 : 4;
      offsetX = (Math.random() - 0.5) * intensity;
      offsetY = (Math.random() - 0.5) * (intensity * 0.5);
    }

    tctx.font = '700 28px "SF Mono", "Fira Code", Consolas, monospace';
    tctx.textAlign = 'left';
    tctx.textBaseline = 'middle';

    if (expGlitchBurst) {
      tctx.fillStyle = 'rgba(0, 240, 255, 0.65)';
      tctx.fillText(theme.label, 58 + offsetX - 3, 68 + offsetY);
      tctx.fillStyle = 'rgba(255, 0, 110, 0.65)';
      tctx.fillText(theme.label, 58 + offsetX + 3, 68 + offsetY);
    }

    tctx.shadowColor = theme.glow;
    tctx.shadowBlur = isInactive ? 0 : 14;
    tctx.fillStyle = theme.primary;
    tctx.fillText(theme.label, 58 + offsetX, 68 + offsetY);

    tctx.shadowBlur = 0;

    if (!isInactive) {
      const blinkRate = isUnstable || isExperimental ? 12 : isAwaiting ? 18 : 28;
      const cursorVisible = Math.floor(frame / blinkRate) % 2 === 0;
      if (cursorVisible) {
        const textWidth = tctx.measureText(theme.label).width;
        tctx.fillStyle = theme.primary;
        tctx.fillRect(64 + textWidth + offsetX, 55 + offsetY, 10, 24);
      }
    }

    tctx.font = '500 11px "SF Mono", "Fira Code", Consolas, monospace';
    tctx.fillStyle = isInactive
      ? 'rgba(255, 255, 255, 0.25)'
      : 'rgba(255, 255, 255, 0.45)';
    const subText = isExperimental ? `> ${theme.sub} [EXP]` : `> ${theme.sub}`;
    tctx.fillText(subText, 58 + (expGlitchBurst ? offsetX * 0.5 : 0), 98);

    if (expGlitchBurst) {
      const sliceCount = Math.floor(Math.random() * 3) + 1;
      for (let i = 0; i < sliceCount; i++) {
        const sliceY = 30 + Math.random() * (height - 40);
        const sliceH = 3 + Math.random() * 8;
        const shiftX = (Math.random() - 0.5) * 18;

        tctx.drawImage(
          terminalCanvas,
          0,
          sliceY * dpr,
          width * dpr,
          sliceH * dpr,
          shiftX,
          sliceY,
          width,
          sliceH
        );
      }
      
      if (Math.random() > 0.5) {
        tctx.fillStyle =
          Math.random() > 0.5
            ? 'rgba(0, 240, 255, 0.18)'
            : 'rgba(210, 168, 255, 0.18)';
        tctx.fillRect(
          Math.random() * width * 0.5,
          30 + Math.random() * (height - 35),
          40 + Math.random() * 120,
          2
        );
      }
    }

    tctx.restore();
    requestAnimationFrame(render);
  }

  render();
})();
