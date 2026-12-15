/* Smart Heating Card Beta 0.7.0 — reference-aligned graphite glass controller */
const SH_VERSION = '0.10.4';
const SH_CANVAS_W = 1280;
/* 0.8.0: narrow screens are drawn on a fixed 400 × 852 px phone canvas and scaled to the card width. */
/* 0.9.0: realistic GPU-only dial flame, block/panel opacity, phone dial spacing, taps pass through side blocks to the −/+ buttons. */
const SH_MOBILE_W = 400;
const SH_MOBILE_H = 852;
const SH_DESIGN_TOKENS = Object.freeze({
  shared: Object.freeze({
    font: 'Arial,Helvetica,sans-serif',
    displayFont: "'7segment','Arial Narrow',monospace",
    cardRadius: '22px',
    blockRadius: 'clamp(12px,1.4cqw,22px)',
    railGap: 'clamp(6px,.9cqw,14px)',
    panelRadius: 'clamp(18px,2.4cqw,38px)',
    dialWidth: '40cqw',
    tempSize: 'clamp(34px,14cqw,130px)',
    targetSize: 'clamp(16px,5.5cqw,62px)'
  }),
  dark: Object.freeze({
    accent: '#ff9b24', text: '#f1f4f7',
    frameBorder: '#344149',
    shellBg: 'linear-gradient(145deg,#263238 0%,#111a20 16%,#080e12 62%,#1b252b 100%)',
    shellShadow: '0 24px 55px #000e,inset 0 2px #ffffff36,inset 0 -5px 18px #000,0 0 0 1px #06090b',
    deviceBg: 'linear-gradient(150deg,#18242a 0%,#0b1217 42%,#071015 78%,#1d282e 100%)',
    deviceShadow: 'inset 0 0 0 2px #05090b,inset 0 0 0 4px #ffffff0d,inset 0 0 25px #000',
    screenBorder: '#52616a',
    screenBg: 'radial-gradient(ellipse at 50% 38%,#1b272d 0%,#10191e 52%,#080f13 100%)',
    screenShadow: 'inset 0 0 35px #000e,0 1px #ffffff30,0 0 0 6px #080d11,0 0 0 7px #3d4a52',
    glassHi: '#ffffff12', glassLo: '#07101888', glassBorder: '#ffffff22'
  }),
  light: Object.freeze({
    accent: '#f28a16', text: '#17212b',
    frameBorder: '#ffffffcc',
    shellBg: 'linear-gradient(145deg,#ffffff 0%,#f6f8fa 16%,#eef2f5 62%,#dfe5ea 100%)',
    shellShadow: '0 22px 50px #64748b38,inset 0 1px #fff,inset 0 -1px #cbd5e1,0 0 0 1px #ffffffaa',
    deviceBg: 'linear-gradient(150deg,#f9fbfc 0%,#edf1f4 42%,#e3e9ee 78%,#d6dee5 100%)',
    deviceShadow: 'inset 0 0 0 1px #ffffff,inset 0 0 24px #94a3b833,inset 0 0 0 0 #ffffff00',
    screenBorder: '#b9c3cc',
    screenBg: 'radial-gradient(ellipse at 50% 38%,#1d2830 0%,#0e171d 52%,#070d12 100%)',
    screenShadow: 'inset 0 0 30px #000c,0 1px #ffffff20,0 0 0 5px #e8edf1,0 0 0 6px #aab5bf',
    glassHi: '#ffffffdd', glassLo: '#eef2f5d9', glassBorder: '#ffffffee'
  })
});
/* Stage D1 — background. Default scenes are blurred SVG interiors matching the supplied dark/light references. */
const SH_CSS_SAFE = (value) => String(value).replace(/["'()\\\s<>]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase().padStart(2, '0'));
const SH_SAFE_BG_URL = (value) => {
  const v = String(value == null ? '' : value).trim();
  if (!v || !/^(https?:\/\/|\/(?!\/)|data:image\/(png|jpe?g|webp|gif|avif|svg\+xml)[;,])/i.test(v)) return '';
  return SH_CSS_SAFE(v);
};
const SH_BG_SCENES = {
  dark: "<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' viewBox='0 0 1600 980' preserveAspectRatio='xMidYMid slice'><defs><path id='l' d='M0 0C34 -55 36 -130 0 -190C-36 -130 -34 -55 0 0Z'/><linearGradient id='b' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#142029'/><stop offset='.5' stop-color='#0f1b26'/><stop offset='1' stop-color='#0b151e'/></linearGradient><radialGradient id='g' cx='.78' cy='.4' r='.55'><stop offset='0' stop-color='#1d3144' stop-opacity='.85'/><stop offset='1' stop-color='#1d3144' stop-opacity='0'/></radialGradient><linearGradient id='w' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#506a7e'/><stop offset='1' stop-color='#22344a'/></linearGradient><linearGradient id='d' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#1b1f26'/><stop offset='.32' stop-color='#262124'/><stop offset='.52' stop-color='#33261f'/><stop offset='.72' stop-color='#232124'/><stop offset='1' stop-color='#1b2029'/></linearGradient><linearGradient id='s' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#000' stop-opacity='0'/><stop offset='1' stop-color='#000' stop-opacity='.35'/></linearGradient><filter id='f' x='-30%' y='-30%' width='160%' height='160%'><feGaussianBlur stdDeviation='6'/></filter><filter id='h' x='-30%' y='-30%' width='160%' height='160%'><feGaussianBlur stdDeviation='24'/></filter></defs><rect width='1600' height='980' fill='url(#b)'/><rect width='1600' height='980' fill='url(#g)'/><g filter='url(#h)'><ellipse cx='820' cy='-30' rx='240' ry='110' fill='#4a362a' opacity='.55'/><rect x='1040' y='-40' width='420' height='320' fill='#34495b' opacity='.55'/></g><g filter='url(#f)'><rect x='1085' y='-30' width='125' height='300' fill='url(#w)' opacity='.9'/><rect x='1255' y='-30' width='160' height='300' fill='url(#w)' opacity='.78'/><rect x='1210' y='-30' width='45' height='300' fill='#0b1620' opacity='.9'/><rect x='1415' y='-30' width='40' height='300' fill='#0b1620' opacity='.7'/><use xlink:href='#l' transform='translate(10 980) rotate(-62) scale(1.17 1.30)' fill='#25390b'/><use xlink:href='#l' transform='translate(10 980) rotate(-40) scale(1.38 1.53)' fill='#1d3109'/><use xlink:href='#l' transform='translate(10 980) rotate(-18) scale(1.26 1.40)' fill='#2a420f'/><use xlink:href='#l' transform='translate(10 980) rotate(5) scale(1.42 1.58)' fill='#16260a'/><use xlink:href='#l' transform='translate(10 980) rotate(28) scale(1.43 1.59)' fill='#25390b'/><use xlink:href='#l' transform='translate(10 980) rotate(-80) scale(1.06 1.17)' fill='#1d3109'/><use xlink:href='#l' transform='translate(10 980) rotate(-100) scale(1.02 1.13)' fill='#2a420f'/><use xlink:href='#l' transform='translate(20 -10) rotate(110) scale(1.05 1.17)' fill='#14220b'/><use xlink:href='#l' transform='translate(20 -10) rotate(135) scale(1.11 1.23)' fill='#1b2d0c'/><use xlink:href='#l' transform='translate(20 -10) rotate(160) scale(1.14 1.26)' fill='#101a0a'/><use xlink:href='#l' transform='translate(20 -10) rotate(85) scale(1.21 1.34)' fill='#14220b'/><use xlink:href='#l' transform='translate(20 -10) rotate(60) scale(1.11 1.23)' fill='#1b2d0c'/><use xlink:href='#l' transform='translate(20 -10) rotate(185) scale(1.20 1.33)' fill='#101a0a'/><use xlink:href='#l' transform='translate(20 -10) rotate(35) scale(0.76 0.84)' fill='#14220b'/><use xlink:href='#l' transform='translate(1620 240) rotate(-100) scale(0.70 0.78)' fill='#1f3322'/><use xlink:href='#l' transform='translate(1620 240) rotate(-80) scale(1.00 1.11)' fill='#25402a'/><use xlink:href='#l' transform='translate(1620 240) rotate(-125) scale(0.66 0.73)' fill='#182a1c'/><use xlink:href='#l' transform='translate(1620 240) rotate(-60) scale(0.89 0.99)' fill='#1f3322'/><rect x='-50' y='925' width='1700' height='120' fill='url(#d)'/><rect x='-50' y='925' width='1700' height='120' fill='url(#s)'/><rect x='-50' y='918' width='1700' height='10' fill='#3b4655' opacity='.65'/></g></svg>",
  light: "<svg xmlns='http://www.w3.org/2000/svg' xmlns:xlink='http://www.w3.org/1999/xlink' viewBox='0 0 1600 980' preserveAspectRatio='xMidYMid slice'><defs><path id='l' d='M0 0C34 -55 36 -130 0 -190C-36 -130 -34 -55 0 0Z'/><linearGradient id='b' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#efe6dd'/><stop offset='.5' stop-color='#ddd0cb'/><stop offset='1' stop-color='#d7c6ba'/></linearGradient><linearGradient id='d' x1='0' y1='0' x2='1' y2='0'><stop offset='0' stop-color='#d89f6d'/><stop offset='.45' stop-color='#cda17d'/><stop offset='1' stop-color='#d9baa3'/></linearGradient><linearGradient id='e' x1='0' y1='0' x2='0' y2='1'><stop offset='0' stop-color='#fff' stop-opacity='.22'/><stop offset='.4' stop-color='#fff' stop-opacity='0'/><stop offset='1' stop-color='#6b4a2e' stop-opacity='.22'/></linearGradient><filter id='f' x='-30%' y='-30%' width='160%' height='160%'><feGaussianBlur stdDeviation='6'/></filter><filter id='h' x='-30%' y='-30%' width='160%' height='160%'><feGaussianBlur stdDeviation='20'/></filter></defs><rect width='1600' height='980' fill='url(#b)'/><g filter='url(#h)'><rect x='330' y='-30' width='300' height='330' fill='#c3c2cc' opacity='.75'/></g><g filter='url(#f)'><rect x='640' y='-30' width='30' height='270' fill='#f3e6da' opacity='.9'/><rect x='702' y='-30' width='34' height='270' fill='#e8d4c9' opacity='.9'/><rect x='764' y='-30' width='30' height='270' fill='#f3e6da' opacity='.9'/><rect x='826' y='-30' width='34' height='270' fill='#e8d4c9' opacity='.9'/><rect x='888' y='-30' width='30' height='270' fill='#f3e6da' opacity='.9'/><rect x='950' y='-30' width='34' height='270' fill='#e8d4c9' opacity='.9'/><rect x='1012' y='-30' width='30' height='270' fill='#f3e6da' opacity='.9'/><rect x='1074' y='-30' width='34' height='270' fill='#e8d4c9' opacity='.9'/><rect x='1136' y='-30' width='30' height='270' fill='#f3e6da' opacity='.9'/><rect x='1198' y='-30' width='34' height='270' fill='#e8d4c9' opacity='.9'/><rect x='1260' y='-30' width='30' height='270' fill='#f3e6da' opacity='.9'/><rect x='1322' y='-30' width='34' height='270' fill='#e8d4c9' opacity='.9'/><rect x='1384' y='-30' width='30' height='270' fill='#f3e6da' opacity='.9'/><rect x='1446' y='-30' width='34' height='270' fill='#e8d4c9' opacity='.9'/><rect x='1508' y='-30' width='30' height='270' fill='#f3e6da' opacity='.9'/><rect x='1570' y='-30' width='34' height='270' fill='#e8d4c9' opacity='.9'/><rect x='1560' y='-30' width='90' height='300' fill='#f1e3d6' opacity='.9'/><use xlink:href='#l' transform='translate(30 0) rotate(110) scale(1.33 1.47)' fill='#506c12'/><use xlink:href='#l' transform='translate(30 0) rotate(135) scale(1.32 1.47)' fill='#617523'/><use xlink:href='#l' transform='translate(30 0) rotate(160) scale(0.84 0.93)' fill='#6d814e'/><use xlink:href='#l' transform='translate(30 0) rotate(85) scale(0.86 0.95)' fill='#4c5e21'/><use xlink:href='#l' transform='translate(30 0) rotate(60) scale(1.26 1.40)' fill='#506c12'/><use xlink:href='#l' transform='translate(30 0) rotate(185) scale(1.21 1.34)' fill='#617523'/><use xlink:href='#l' transform='translate(30 0) rotate(35) scale(1.17 1.30)' fill='#6d814e'/><use xlink:href='#l' transform='translate(30 0) rotate(10) scale(0.98 1.08)' fill='#4c5e21'/><use xlink:href='#l' transform='translate(0 260) rotate(60) scale(0.70 0.78)' fill='#82964b'/><use xlink:href='#l' transform='translate(0 260) rotate(85) scale(0.65 0.72)' fill='#617523'/><use xlink:href='#l' transform='translate(0 260) rotate(110) scale(0.77 0.85)' fill='#82964b'/><use xlink:href='#l' transform='translate(0 260) rotate(40) scale(0.67 0.74)' fill='#617523'/><use xlink:href='#l' transform='translate(10 990) rotate(-62) scale(1.13 1.25)' fill='#617523'/><use xlink:href='#l' transform='translate(10 990) rotate(-40) scale(1.02 1.13)' fill='#506c12'/><use xlink:href='#l' transform='translate(10 990) rotate(-18) scale(1.33 1.48)' fill='#7d9340'/><use xlink:href='#l' transform='translate(10 990) rotate(5) scale(0.97 1.08)' fill='#4c5e21'/><use xlink:href='#l' transform='translate(10 990) rotate(28) scale(1.26 1.40)' fill='#617523'/><use xlink:href='#l' transform='translate(10 990) rotate(-80) scale(1.15 1.28)' fill='#506c12'/><use xlink:href='#l' transform='translate(10 990) rotate(-100) scale(0.96 1.07)' fill='#7d9340'/><use xlink:href='#l' transform='translate(1630 230) rotate(-100) scale(0.84 0.93)' fill='#818f31'/><use xlink:href='#l' transform='translate(1630 230) rotate(-80) scale(0.80 0.89)' fill='#6d814e'/><use xlink:href='#l' transform='translate(1630 230) rotate(-125) scale(0.70 0.78)' fill='#818f31'/><use xlink:href='#l' transform='translate(1630 230) rotate(-60) scale(1.01 1.12)' fill='#6d814e'/><rect x='-50' y='735' width='1700' height='300' fill='url(#d)'/><rect x='-50' y='735' width='1700' height='300' fill='url(#e)'/><rect x='-50' y='722' width='1700' height='22' fill='#f3e1c9' opacity='.9'/></g></svg>"
};
const SH_BG_SCENE_CACHE = {};
/* 0.10.0: delay before a −/+ tap or a released slider is sent to Home Assistant. */
/* `send_delay` in the card config (ms, 0 = send at once) overrides it; the headless tests set SH_SEND_DELAY_MS = 0. */
const SH_SEND_DELAY = Number.isFinite(Number(globalThis.SH_SEND_DELAY_MS)) ? Number(globalThis.SH_SEND_DELAY_MS) : 800;
const SH_SLIDE_DELAY = Math.min(250, SH_SEND_DELAY);
const SH_DEFAULT_BG = (theme) => {
  const key = theme === 'light' ? 'light' : 'dark';
  return SH_BG_SCENE_CACHE[key] || (SH_BG_SCENE_CACHE[key] = 'data:image/svg+xml;utf8,' + SH_CSS_SAFE(encodeURIComponent(SH_BG_SCENES[key])));
};
/* Fallback when the Home Assistant image upload API is unavailable: downscale and embed as a JPEG data URL. */
const SH_IMAGE_TO_DATA_URL = (file) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onerror = () => reject(new Error('read'));
  reader.onload = () => {
    const img = new Image();
    img.onerror = () => reject(new Error('decode'));
    img.onload = () => {
      const encode = (maxW, quality) => {
        const k = Math.min(1, maxW / (img.naturalWidth || maxW));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round((img.naturalWidth || maxW) * k));
        canvas.height = Math.max(1, Math.round((img.naturalHeight || maxW) * k));
        canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL('image/jpeg', quality);
      };
      let url = encode(1600, 0.8);
      if (url.length > 600000) url = encode(1280, 0.65);
      resolve(url);
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
});
const SH_7SEGMENT_BASE64 = 'd09GRgABAAAAAAegAA4AAAAAEKwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABPUy8yAAADpAAAADAAAABWCdMC32NtYXAAAAKYAAABDAAAAuwAIEryY3Z0IAAABuwAAAAYAAAAGAMpAENmcGdtAAAHBAAAACIAAAAi18bhKmdseWYAAASUAAACWAAACNBRu2hgaGVhZAAAAUQAAAAzAAAANit/NttoaGVhAAACLAAAACQAAAAkA4AFI2htdHgAAAJQAAAARgAAAIwKUAoaa2VybgAAA9QAAAAYAAAAGAAJAJBsb2NhAAAEDAAAAIYAAACGT7JNkG1heHAAAAPsAAAAIAAAACAAYABCbmFtZQAAAXgAAAC0AAABNBJAOG5wb3N0AAAHiAAAABcAAAAg/79slnByZXAAAAcoAAAAXQAAAHOLNgEkeNpjYGRgAGHX8Ftb4/ltviowszCAwDHnlgYQ/SQlr+//3f8XGB8zg7gcDEwgCgBZCQzhAHjaTcsBRwNhAIDhZ23FUpMiDJxAqF212tUEQpQRjQC4cuqs3eXuEpB+RD84zYcDHi8vNn3r6vT6OnYdBq8ZGAZ3W73X8rp9P8EbdhwF9w0J3jJxHbxtoArec+DXvVQhcqP0rFL6UlvIPcq8+vQuVUkcm6/KUqbQSLxpND5MxWKNUiVXSC2MvCgtxRJ1+zN3Zyby4NbMk0yllisVImMjJ0ZOnRk7d2EicelKtGrT//oHJoIi1wABAAADYP9AAAAB4P/d//8AAAQAAEAAAAAAAAAAAAAAAAAABHjaYwCBLQyGDAz/7zI+YKhmLGSMYfBj0GVwYShg0AWydYE8FyDUZagGi+rigC5w0g9NlR9CBVTGDyrmAobVUPsYALJUEm0AAHjaLdIDckRBFIXhjm3btm3btm1jUVlSljCFmH/PnPvqq/PcNMa4GQ/jTwZyUO7PxlWNSJU2pEs9csQXuRKFPKlBoXihSPxQLO4oRR38US9uaJJqtEgt2iQS7RKODolCp/ijC72IRp8EoB/DiMeI+GMU40jBhIRgUsIwhTmkY14CsSBRWJIarIg3VsUXa9hCDrYlBjsSgV0pxJ54YR8HKMIhjpCIY5ygBKeSgjNcoQzXuEMG7iUQj1KHJ2lg+UMB40eGWToPt3QeYek80tJ5lKXzcsD4khWAqSebAePBlIZD/0xfA0wWXU1EimtPZpcC9r5jDTvOb92+HHjl3J98szhvJd/xwXn4P6d1OCZ42mNgZGBgnMDAysDABIQMDP8gNBADZQgDBwaF3z+ZE/47MDAwJzAcgAkDAMw8BroAAAABAAAAFAABAAEABgAAAAAAAgACAHgAAQAAAEIACAACADAABwABAAAAAQADAAAACgAHAAcAAQAAAAAAFAAhADUASwBhAHQAiQCfALIAyQDUAOgA/AENASEBOAFGAWABdwGOAZ8BswHEAdgB7AH9AhECHwIwAkQCWAJsAnoCjgKcArMCwQLVAuwDAAMOAyIDOQNKA1gDbAN6A4sDnwOqA7gDyQPXA+ID8wQEBA8EGgQrBDYEQQRMBFcEaARoAAB42o2VAWQbURjH/9+7u/faDS3Zeq5KJ8eCLFyF3lgrFVFkZAEMYwdUxmgDEGwAEDZAsKUwiuGqAxgASDEAZKAAALAWsuRl9LP38hzycPm9//f/f999CQT2cIHv4jU8KKBBdeWldbUnM/ly/rnIMupmGUCz37NfiJHAA9SciOWRTPQ3GIhzGnmAhLzyKaAqxZX9FxTSWX68E1+XxHl7S4DojIZ0I/5AQv2gtUCKKqVbG6JCH5499zbLh+LzSdS4ixKA6A0UTai/ZFWwvmBDJVWF3jV3N/yDJ9RMotuj6ASEDkA9ZLo++R5V03qo4nLlS75Tuo6j7C09BqGGGF//KQaKHohqqp42RPjp1SNvo3z4vr0d3+raaNEQV2K6JB/S3GdJVdL9NPzW3N0U4TH9TKK78nYbIJxSl8aUI1jUDnyqlnTx0+blQfOSPiZJgtkMNYBuPKAMD4vT12egT6lPBUBgDXNaZ1/0ackJBLBqGLfXNddx1WJci1W5J9bACdCEKXG/nKs5OGXQAyjDnzujW6/lvGN6VStpZU02YrQxK02MbYShFHMOqnAXzYp8bm7vJic1oayEdCj1xHSlG9O1Kt5xphQbXPF5S1vH2exYrdW9MbiW2aFCGqbrjvme8ESmkpmo4HZweiKmFsJUHVNu13BndDhzV1TcmbVbZl0B6X7jbFV0rsDeG8odiVqOt9bYa8rN2zyh2W++TVZiQn3rznb4tAr85gtI93bxJPpf778NoOH9JNjTrqnGM+h7oyXB7g0Wauypv3TP8nLHoB71eX7nXHSNvx1lGvoDAABgAA0AAAAAAAAAAAAA//gABwAj/9ywACwAuQP+P+ALPi2wASywACuwAf0wMS2wAiywACs+MDEtAAB42h3HBRFDQRAD0M9oIjNx0u76KIOVU5NTeLT4ot7/UE8D1DnvwvPHezEvGv0DjTRo95v2iqPgoN1u0FRz70XdtZyZ1lLcNg83i+dZ3014QoMj3LTQ7lppGYwKIc8AAAB42mNgZmD4/yen7P8BBgUGLAAAeTsEwAA=';

function ensureGlobal7SegmentFont() {
  if (typeof document === 'undefined') return;
  const FONT_ID = 'smart-heating-7segment-font';
  if (!document.getElementById(FONT_ID)) {
    const style = document.createElement('style');
    style.id = FONT_ID;
    style.textContent = `@font-face {
  font-family: '7segment';
  src: url('data:font/woff;base64,${SH_7SEGMENT_BASE64}') format('woff'),
       url('/hacsfiles/ha-smart-heating-card-beta/fonts/7segment.woff') format('woff');
  font-weight: normal;
  font-style: normal;
  font-display: block;
}`;
    try {
      (document.head || document.documentElement).appendChild(style);
    } catch (e) {}
  }
  if (typeof FontFace !== 'undefined' && document.fonts) {
    try {
      const isLoaded = document.fonts.check && document.fonts.check('12px 7segment');
      if (!isLoaded) {
        const font = new FontFace('7segment', `url('data:font/woff;base64,${SH_7SEGMENT_BASE64}') format('woff'), url('/hacsfiles/ha-smart-heating-card-beta/fonts/7segment.woff') format('woff')`, {
          weight: 'normal',
          style: 'normal',
          display: 'block'
        });
        font.load().then(loadedFont => {
          document.fonts.add(loadedFont);
        }).catch(() => {});
      }
    } catch (e) {}
  }
}
ensureGlobal7SegmentFont();

const SH_LANG_KEY = 'smart-heating-card-beta-language';
const SH_THEME_KEY = 'smart-heating-card-beta-theme';
const SH_THEME_SCHED_KEY = 'smart-heating-card-beta-theme-schedule';
const SH_TEMP_STEP_KEY = 'smart-heating-card-beta-temp-step';
const SH_OPEN_KEY = 'smart-heating-card-beta-open-sections';
const SH_PROG_KEY = 'smart-heating-card-beta-programs';
const SH_ACTIVE_PROG_KEY = 'smart-heating-card-beta-active-program';
const SH_ECO_TIMER_KEY = 'smart-heating-card-beta-eco-timer';
const SH_RELAY_TIMEOUT_KEY = 'smart-heating-card-beta-relay-timeout';
const SH_ECO_TEMP_KEY = 'smart-heating-card-beta-eco-temp';
const SH_MIN_TARGET_KEY = 'smart-heating-card-beta-min-target';
const SH_MAX_TARGET_KEY = 'smart-heating-card-beta-max-target';
// Beta owns its browser settings, but migrates values from the production card once.
const SH_LEGACY_KEYS = {
  'smart-heating-card-beta-language': 'smart-heating-language',
  'smart-heating-card-beta-temp-step': 'smart-heating-temp-step',
  'smart-heating-card-beta-open-sections': 'smart-heating-open-sections',
  'smart-heating-card-beta-programs': 'smart-heating-programs',
  'smart-heating-card-beta-active-program': 'smart-heating-active-program',
  'smart-heating-card-beta-eco-timer': 'smart-heating-eco-timer',
  'smart-heating-card-beta-relay-timeout': 'smart-heating-relay-timeout',
  'smart-heating-card-beta-eco-temp': 'smart-heating-eco-temp',
  'smart-heating-card-beta-min-target': 'smart-heating-min-target',
  'smart-heating-card-beta-max-target': 'smart-heating-max-target',
  'smart-heating-card-beta-visual-contact-1': 'visual_contact_1',
  'smart-heating-card-beta-visual-contact-2': 'visual_contact_2'
};
/* Single source of truth for every tunable the card and its editor share. */
const SH_DEFAULTS = {
  send_delay: 800,
  blocks_opacity: 1, panel_opacity: 1, m_dial_top: 0, m_dial_bottom: 0, flame_style: 'fire',
  screen_aspect_ratio: 1.64, card_radius: 20, row_offset_y: 0, frame_width: 0,
  bg_blur: 8, bg_dim: 0,
  header_inner_x: -8.5, header_inner_y: -5, line_y: 0.5,
  header_x: 92.5, header_y: -5.5, header_s: 1.53,
  brand_group_x: -1.5, brand_group_y: 1.5,
  brand_x: 4, brand_y: 3, brand_s: 0.81,
  'brand-x': -2, 'brand-y': -5,
  brand_icon_x: 1.5, brand_icon_y: 1, brand_icon_s: 1.77,
  'brand-icon_x': -18, 'brand-icon_y': -26, 'brand-icon_s': 1.3,
  date_group_x: 23, date_group_y: 1, date_x: 7.5, date_y: 14.5, date_s: 1.14,
  clock_x: 2.5, clock_y: -3, clock_s: 1.2, 'clock-x': -11, 'clock-y': -19,
  signal_x: 0.5, signal_y: 5.5, signal_s: 0.96,
  outdoor_visible: true,
  wind_visible: true,
  rain_visible: true,
  climate_x: 0, climate_y: -17, climate_s: 2.44,
  dial_x: 0, dial_y: -20, dial_s: 0.62,
  room_x: 0, room_y: -9.5, room_s: 0.95,
  room_int_visible: true, room_dec_visible: true, room_unit_visible: true,
  room_letter_spacing: 3.5, room_decimal_size: 0.66, room_unit_size: 0.95,
  target_x: 0, target_y: 23.5, target_s: 2.01,
  target_dec_visible: true, target_unit_visible: false, target_unit_gap: 4,
  target_letter_spacing: 2, target_decimal_size: 0.85, target_unit_size: 0.25,
  adjust_x: 0, adjust_y: -22.5, adjust_s: 0.38,
  adjust_gap: 128, adjust_icon_size: 36, adjust_button_size: 69,
  power_visible: true, power_x: 0, power_y: 0, power_s: 1,
  humidity_visible: true, humidity_x: 0, humidity_y: 0, humidity_s: 1,
  'humidity-int_s': 0.99, 'humidity-dec_s': 1.01, 'humidity-unit_s': 1.18,
  humidity_unit_x: 0.5,
  scheme_x: 0, scheme_y: 0, scheme_s: 1,
  connection_x: 0, connection_y: 18.5, connection_s: 1,
  contact_1_active: false,
  panel_x: 0, panel_y: 0, panel_s: 1, panel_h: 0, panel_gap: 0,
  panel_button_size: 1, 'panel-buttons_x': 6, 'panel-buttons_y': 8.5,
  'panel-buttons_s': 0.84, panel_buttons_s: 0.7, panel_buttons_y: 65.5,
  effect_enabled: true, effect_x: 0, effect_y: 1.5, effect_s: 0.96, effect_opacity: 0.5,
  /* D4 left column: 5 glass blocks aligned with the bottom panel, right edge following the dial. */
  left_x: 0, left_y: 0, left_s: 1, lb_width: 28.6, lb_gap: 1.1, lb_spacing: 1.15, lb_radius: 1.8,
  heat_visible: true, status_visible: true,
  lb_heat_h: 121, lb_outdoor_h: 112, lb_wind_h: 97, lb_rain_h: 89, lb_status_h: 80,
  lb_heat_x: 0, lb_heat_y: 0, lb_heat_s: 1, lb_outdoor_x: 0, lb_outdoor_y: 0, lb_outdoor_s: 1,
  lb_wind_x: 0, lb_wind_y: 0, lb_wind_s: 1, lb_rain_x: 0, lb_rain_y: 0, lb_rain_s: 1,
  lb_status_x: 0, lb_status_y: 0, lb_status_s: 1,
  /* D5 right column: clock/date/signal, humidity, connection scheme and a spare block (hidden until it gets an entity).
     Right edge aligned with the bottom panel; the left edge follows the dial. */
  right_x: 0, right_y: 0, right_s: 1, rb_width: 28.6, rb_gap: 1.1, rb_spacing: 1.9, rb_radius: 1.8,
  clock_visible: true, rb_date_visible: true, rb_signal_visible: true, scheme_visible: true, extra_visible: false,
  rb_clock_h: 170, rb_humidity_h: 143, rb_scheme_h: 318, rb_extra_h: 110,
  rb_clock_x: 0, rb_clock_y: 0, rb_clock_s: 1, rb_extra_x: 0, rb_extra_y: 0, rb_extra_s: 1,
  /* D6: column heights (% of the card height), per-block title / value text size, bottom panel corner radius and button gap. */
  lb_height: 67.9, rb_height: 68.1, panel_radius: 3.5, panel_btn_gap: 11.3,
  lb_heat_ts: 1, lb_heat_vs: 1, lb_outdoor_ts: 1, lb_outdoor_vs: 1, lb_wind_ts: 1, lb_wind_vs: 1, lb_rain_ts: 1, lb_rain_vs: 1,
  rb_clock_ts: 1, rb_clock_vs: 1, rb_humidity_ts: 1, rb_humidity_vs: 1, rb_scheme_ts: 1, rb_scheme_vs: 1};
/* Groups get a --<id>-x/-y/-s triplet; items are the individual blocks inside them. */
const SH_GROUPS = ['header', 'weather', 'climate', 'panel'];
const SH_ITEMS = ['brand', 'brand-icon', 'date', 'clock', 'signal', 'outdoor', 'wind', 'rain', 'dial', 'room', 'target', 'adjust', 'power', 'humidity', 'humidity-int', 'humidity-dec', 'humidity-unit', 'scheme'];
const SH_UNAVAILABLE = ['unknown', 'unavailable', 'none'];
const SH_RAIN_ICON_SUN = '<circle cx="16" cy="16" r="6"/><path d="M16 2v4M16 26v4M2 16h4M26 16h4M6.3 6.3l2.8 2.8M22.9 22.9l2.8 2.8M25.7 6.3l-2.8 2.8M9.1 22.9l-2.8 2.8"/>';
const SH_RAIN_ICON_CLOUD_LIGHT = '<path d="M7 25h17a5 5 0 0 0 0-10 7.5 7.5 0 0 0-14.4 2A4.5 4.5 0 0 0 7 25Z"/>';
const SH_RAIN_ICON_RAINY = '<path d="M7 21h17a5 5 0 0 0 .5-10A8 8 0 0 0 9 12a4.5 4.5 0 0 0-2 9Z"/><path d="m10 25-2 4m8-4-2 4m8-4-2 4"/>';
const SH_RAIN_ICON_WINDY = '<path d="M3 11h16c3 0 3-5 0-5-1.4 0-2.4.7-3 1.8M3 16h22c4 0 4 6 0 6-1.7 0-2.8-.8-3.5-2M3 21h10"/>';
const SH_RAIN_ICONS = {
  'sunny': SH_RAIN_ICON_SUN,
  'clear': SH_RAIN_ICON_SUN,
  'clear-night': '<path d="M22 19a9 9 0 1 1-8-14 7.5 7.5 0 0 0 8 14Z"/>',
  'partlycloudy': '<circle cx="11" cy="10" r="4.5"/><path d="M11 2.5v2.5M11 15v2M3 10h2M17 10h2M5.6 4.6l1.8 1.8M16.4 4.6l-1.8 1.8"/><path d="M9 26h14a5 5 0 0 0 .5-10 7.5 7.5 0 0 0-13.3-3 4.5 4.5 0 0 0-1.2 13Z"/>',
  'cloudy': SH_RAIN_ICON_CLOUD_LIGHT,
  'overcast': SH_RAIN_ICON_CLOUD_LIGHT,
  'fog': '<path d="M8 16h16a5 5 0 0 0 0-10 7.5 7.5 0 0 0-14.2 2.2"/><path d="M4 21h24M4 26h24"/>',
  'rainy': SH_RAIN_ICON_RAINY,
  'pouring': '<path d="M7 19h17a5 5 0 0 0 .5-10A8 8 0 0 0 9 10a4.5 4.5 0 0 0-2 9Z"/><path d="m9 23-2 6m6-6-2 6m6-6-2 6m6-6-2 6"/>',
  'snowy': '<path d="M7 16h17a5 5 0 0 0 0-10A8 8 0 0 0 9 8a4.5 4.5 0 0 0-2 8Z"/><path d="M11 21v6m-3-3h6m4-3v6m-3-3h6m4-3v6m-3-3h6"/>',
  'snowy-rainy': '<path d="M7 16h17a5 5 0 0 0 0-10A8 8 0 0 0 9 8a4.5 4.5 0 0 0-2 8Z"/><path d="M11 21v6m-3-3h6m4-3v6m-3-3h6m4-3v6m-3-3h6"/>',
  'lightning': '<path d="M7 17h17a5 5 0 0 0 0-10A8 8 0 0 0 9 9a4.5 4.5 0 0 0-2 8Z"/><path d="M18 17l-5 8h5l-4 6"/>',
  'lightning-rainy': '<path d="M7 17h17a5 5 0 0 0 0-10A8 8 0 0 0 9 9a4.5 4.5 0 0 0-2 8Z"/><path d="M18 17l-5 8h5l-4 6"/>',
  'hail': '<path d="M7 16h17a5 5 0 0 0 0-10A8 8 0 0 0 9 8a4.5 4.5 0 0 0-2 8Z"/><circle cx="11" cy="23" r="1.6"/><circle cx="17" cy="25" r="1.6"/><circle cx="23" cy="22" r="1.6"/>',
  'windy': SH_RAIN_ICON_WINDY,
  'windy-variant': SH_RAIN_ICON_WINDY,
  'exceptional': '<path d="M16 3 3 27h26L16 3Z"/><path d="M16 13v7"/><circle cx="16" cy="23" r="0.9" fill="currentColor" stroke="none"/>'};
const SH_WEATHER_TEXT = (raw, tr) => {
  if (raw === null || raw === undefined || raw === '' || raw === '—') return '—';
  const s = String(raw).trim().toLowerCase();
  if (s === 'sunny') return tr('weather_sunny');
  if (s === 'clear') return tr('weather_clear');
  if (s === 'clear-night') return tr('weather_night');
  if (s === 'partlycloudy') return tr('weather_partlycloudy');
  if (s === 'cloudy') return tr('weather_cloudy');
  if (s === 'overcast') return tr('weather_overcast');
  if (s === 'rainy' || s === 'rain') return tr('weather_rainy');
  if (s === 'pouring') return tr('weather_pouring');
  if (s === 'snowy' || s === 'snow') return tr('weather_snowy');
  if (s === 'snowy-rainy') return tr('weather_sleet');
  if (s === 'fog') return tr('weather_fog');
  if (s === 'hail') return tr('weather_hail');
  if (s === 'lightning' || s === 'lightning-rainy') return tr('weather_thunder');
  if (s === 'windy' || s === 'windy-variant') return tr('weather_windy');
  const num = Number(raw);
  if (Number.isFinite(num)) {
    if (num <= 0) return tr('weather_dry');
    return (Math.round(num * 10) / 10) + ' мм';
  }
  return String(raw);
};

const SH_RAIN_ICON = (state) => SH_RAIN_ICONS[String(state ?? '').trim().toLowerCase()] || SH_RAIN_ICON_RAINY;
const SH_DOTS = '<span class="sh-dots"><i></i><i></i><i></i></span>';
const SH_DICT = {
  uk: {outage_title: 'Відключення світла: котел і прогрів', st_on: 'Увімкнено', st_off: 'Вимкнено', outage_control: 'Керувати котлом за графіком відключень', outage_pre_off: 'Вимкнути котел за, хв', outage_resume: 'Увімкнути, якщо відключення не сталося, через, хв', preheat: 'Прогрів перед відключенням', preheat_lead: 'Перевірити температуру за, хв до відключення', preheat_delta: 'Увімкнути, якщо нижче цільової на, °C', preheat_invalid: 'Перевірка прогріву має бути раніше, ніж вимкнення котла', outage_no_entity: 'Сенсор часу відключення не вибрано. Виберіть його в редакторі картки: Керування → Відключення світла та інвертор.', save: 'Зберегти', st_outage_on: 'Керування за графіком відключень увімкнено', st_outage_off: 'Керування за графіком відключень вимкнено', st_pre_outage: 'Котел вимкнено перед відключенням', st_preheat_on: 'Прогрів перед відключенням увімкнено', st_preheat_off: 'Прогрів перед відключенням вимкнено', st_preheat_run: 'Триває прогрів перед відключенням', st_check_at: 'перевірка', render_error: 'Помилка відображення картки Smart Heating', power_grid: 'Живлення від мережі', power_inverter: 'Живлення від інвертора', power_off_at: 'Світло вимкнуть', power_off_short: 'Вимкнуть', power_on_at: 'Світло увімкнуть', power_on_short: 'Увімкнуть', power_at: 'о', power_tomorrow: 'завтра', unit_min: 'хв', unit_h: 'год', signal: 'Сигнал', alert_tip: 'Порада: перевірте живлення реле, якість сигналу бездротової мережі або перезапустіть відповідний модуль.', got_it: 'Зрозуміло', cancel: 'Скасувати', confirm: 'Підтвердити', unit_s: 'с', label_hide: 'Приховати підпис', label_show: 'Показати підпис', history_empty: 'Дані історії завантажуються або відсутні', alert_title: 'Аварія: Блок {n} (Контакт {n})', alert_default: 'Немає зв’язку або сталася помилка синхронізації з реле.', c1_on_title: 'Увімкнення Контакту 1', c1_off_title: 'Вимкнення Контакту 1', c1_on_msg: 'Увімкнути Контакт 1 (автоматичний термостат)? Котел працюватиме за температурою та гістерезисом.', c1_off_msg: 'Вимкнути Контакт 1 (автоматичний термостат)? Автоматичне керування за температурою буде вимкнено.', c1_on_both: 'Обидва контакти активні: термостат керує Контактом 1, а старий програматор працює паралельно через Контакт 2.', c1_on_only: 'Активний тільки Блок 1: котел керується за датчиком температури та гістерезисом.', c1_off_c2: 'Блок 1 вимкнено. Керування здійснюється тільки старим програматором через Контакт 2.', both_off: 'Обидва блоки вимкнені: режим очікування, котел не запускається.', c2_on_title: 'Увімкнення Контакту 2', c2_off_title: 'Вимкнення Контакту 2', c2_on_msg: 'Підключити лінію старого програматора через Контакт 2?', c2_off_msg: 'Відключити лінію старого програматора (Контакт 2)?', c2_on_both: 'Обидва контакти активні: старий програматор працює паралельно з автоматичним термостатом.', c2_on_only: 'Активний тільки Блок 2: котел керується виключно зовнішнім програматором, автоматика в режимі очікування.', c2_off_c1: 'Контакт 2 вимкнено. Керування тільки за автоматикою Контакту 1.', power_tpl_error: 'Помилка шаблону інвертора', stats_title: 'Добова статистика роботи', prev_day: '◀ Вчора', today: 'Сьогодні', c1_runtime: 'Час роботи контакту #1', cycles: 'Циклів запуску', temp_range: 'Діапазон t°', no_data: 'Немає даних за цей день', boiler_info_title: 'Статус котла', boiler_info_text: 'Котел працює автономно за власною внутрішньою логікою нагріву. Контакти лише надають дозвіл на запуск опалення.', settings: 'НАЛАШТУВАННЯ', outdoor: 'Температура на вулиці', wind: 'Вітер на вулиці', rain: 'Опади на вулиці', humidity: 'Вологість в кімнаті', scheme: 'Схема підключення', contact1: 'Термостат ХА<br><small>Автоматика</small>', contact2: 'Програматор<br><small>Таймер</small>', language: 'МОВА', locale: 'uk-UA', wind_unit: 'м/с', alert_hint: 'Аварійне повідомлення: натисніть для деталей', c1_badge: 'ХА', c2_badge: 'ТАЙМЕР', alert_unavailable: "Сутність контакту #{n} ({id}) має статус '{state}'. Перевірте живлення реле або мережу.", alert_state_missing: 'не знайдено', alert_mismatch: 'Немає зворотного зв\'язку від {id} після команди перемикання (таймаут {timeout}с). Стан не відповідає бажаному.', weather_sunny: 'Ясно', weather_clear: 'Ясно', weather_night: 'Ясно', weather_partlycloudy: 'Мінлива хмарність', weather_cloudy: 'Хмарно', weather_overcast: 'Похмуро', weather_rainy: 'Дощ', weather_pouring: 'Злива', weather_snowy: 'Сніг', weather_sleet: 'Сніг з дощем', weather_fog: 'Туман', weather_hail: 'Град', weather_thunder: 'Гроза', weather_windy: 'Вітряно', weather_dry: 'Без опадів', hysteresis: 'ШВИДКІ НАЛАШТУВАННЯ', labels: 'НАЗВИ ТА ПІДПИСИ', hysteresis_on: 'Гістерезіс увімкнення (дельта)', hysteresis_off: 'Гістерезіс вимкнення (дельта)', hyst_on_desc: 'Дельта зниження температури для вмикання котла', hyst_off_desc: 'Дельта підвищення температури для вимикання котла', temp_step: 'Крок зміни цільової температури', temp_step_desc: 'Крок кнопок +/− цільової температури під колом клімата', labels_hint: 'Введіть власний текст або залиште порожнім для стандартного. Вимикач поруч приховує або показує підпис.', reset_labels: 'Скинути всі тексти', relay_timeout: 'Час перевірки реле (сек)', relay_timeout_desc: 'Час очікування підтвердження фактичного перемикання реле', min_target: 'Мінімальна цільова температура', min_target_desc: 'Нижня межа, нижче якої не можна встановити цільову температуру', max_target: 'Максимальна цільова температура', max_target_desc: 'Верхня межа, вище якої не можна встановити цільову температуру', relay_warning: 'УВАГА: Стан реле не відповідає заданому!', programs_title: 'Опалювальні програми та розклад', eco_mode: 'Режим ЕКО', target_mode: 'Цільова', eco_temp: 'Еко температура', quick_eco: 'Швидкий режим ЕКО (таймер)', quick_eco_desc: 'Тимчасове зниження температури до ЕКО на вибраний час', add_program: '+ Додати програму', active_prog: 'Активна', use_prog: 'Використовувати цю програму', delete_prog: 'Видалити', all_comfort: 'Всі 24г Цільова', all_eco: 'Всі 24г Еко', day_night: 'День/Ніч', remaining: 'залишилось', off: 'Вимкнути', lbl_title: 'Заголовок картки', lbl_subtitle: 'Підзаголовок', lbl_outdoor: 'Температура на вулиці', lbl_wind: 'Вітер на вулиці', lbl_rain: 'Опади на вулиці', lbl_humidity: 'Вологість в кімнаті', lbl_scheme: 'Схема підключення', lbl_contact1: 'Контакт 1', lbl_contact2: 'Контакт 2', theme_section: 'ТЕМА', theme_sched: 'Змінювати тему за розкладом', theme_light_from: 'Світла тема з', theme_dark_from: 'Темна тема з', theme_sched_hint: 'Тема перемикається автоматично в указаний час. Ручне перемикання діє до наступної зміни за розкладом.'},
  en: {outage_title: 'Power outage: boiler and pre-heat', st_on: 'On', st_off: 'Off', outage_control: 'Control the boiler by the outage schedule', outage_pre_off: 'Turn boiler off before, min', outage_resume: 'Resume if no outage after, min', preheat: 'Pre-heat before the outage', preheat_lead: 'Check the temperature before the outage, min', preheat_delta: 'Turn on if below the target by, °C', preheat_invalid: 'The pre-heat check must be earlier than the boiler turn-off', outage_no_entity: 'No outage time sensor selected. Pick it in the card editor: Control → Power outage and inverter.', save: 'Save', st_outage_on: 'Outage schedule control is on', st_outage_off: 'Outage schedule control is off', st_pre_outage: 'Boiler turned off before the outage', st_preheat_on: 'Pre-heat before the outage is on', st_preheat_off: 'Pre-heat before the outage is off', st_preheat_run: 'Pre-heat before the outage is running', st_check_at: 'check', render_error: 'Smart Heating card display error', power_grid: 'Powered by the grid', power_inverter: 'Powered by the inverter', power_off_at: 'Power goes off', power_off_short: 'Goes off', power_on_at: 'Power comes back', power_on_short: 'Back on', power_at: 'at', power_tomorrow: 'tomorrow', unit_min: 'min', unit_h: 'h', signal: 'Signal', alert_tip: 'Tip: check the relay power supply, the wireless signal quality, or restart the module.', got_it: 'Got it', cancel: 'Cancel', confirm: 'Confirm', unit_s: 's', label_hide: 'Hide label', label_show: 'Show label', history_empty: 'History is loading or not available', alert_title: 'Alarm: Block {n} (Contact {n})', alert_default: 'No connection or the relay failed to synchronise.', c1_on_title: 'Turn on Contact 1', c1_off_title: 'Turn off Contact 1', c1_on_msg: 'Turn on Contact 1 (automatic thermostat)? The boiler will follow the temperature and hysteresis.', c1_off_msg: 'Turn off Contact 1 (automatic thermostat)? Automatic temperature control will be disabled.', c1_on_both: 'Both contacts active: the thermostat drives Contact 1 and the old programmer runs in parallel through Contact 2.', c1_on_only: 'Only Block 1 active: the boiler follows the temperature sensor and hysteresis.', c1_off_c2: 'Block 1 off. Only the old programmer controls the boiler through Contact 2.', both_off: 'Both blocks off: standby, the boiler does not start.', c2_on_title: 'Turn on Contact 2', c2_off_title: 'Turn off Contact 2', c2_on_msg: 'Connect the old programmer line through Contact 2?', c2_off_msg: 'Disconnect the old programmer line (Contact 2)?', c2_on_both: 'Both contacts active: the old programmer runs in parallel with the automatic thermostat.', c2_on_only: 'Only Block 2 active: the boiler is controlled by the external programmer only, automation on standby.', c2_off_c1: 'Contact 2 off. Control by Contact 1 automation only.', power_tpl_error: 'Inverter template error', stats_title: 'Daily Heating Statistics', prev_day: '◀ Prev Day', today: 'Today', c1_runtime: 'Contact #1 Runtime', cycles: 'Heating Cycles', temp_range: 'Temp Range', no_data: 'No history recorded for this day', boiler_info_title: 'Boiler Status', boiler_info_text: 'The boiler operates autonomously according to its internal heating curve. The contacts only grant permission to heat.', settings: 'SETTINGS', outdoor: 'Outdoor temperature', wind: 'Wind outside', rain: 'Precipitation', humidity: 'Room humidity', scheme: 'Connection scheme', contact1: 'HA thermostat<br><small>Smart auto</small>', contact2: 'Programmer<br><small>Timer dial</small>', language: 'LANGUAGE', locale: 'en-GB', wind_unit: 'm/s', alert_hint: 'Alert message: tap for details', c1_badge: 'HA', c2_badge: 'TIMER', alert_unavailable: "Contact #{n} entity ({id}) reports state '{state}'. Check the relay power supply or network.", alert_state_missing: 'not found', alert_mismatch: 'No feedback from {id} after the switch command (timeout {timeout}s). The state does not match the desired one.', weather_sunny: 'Sunny', weather_clear: 'Clear', weather_night: 'Clear', weather_partlycloudy: 'Partly cloudy', weather_cloudy: 'Cloudy', weather_overcast: 'Overcast', weather_rainy: 'Rain', weather_pouring: 'Heavy rain', weather_snowy: 'Snow', weather_sleet: 'Sleet', weather_fog: 'Fog', weather_hail: 'Hail', weather_thunder: 'Thunderstorm', weather_windy: 'Windy', weather_dry: 'No rain', hysteresis: 'QUICK SETTINGS', labels: 'TEXTS & LABELS', hysteresis_on: 'Turn-on hysteresis (delta)', hysteresis_off: 'Turn-off hysteresis (delta)', hyst_on_desc: 'Drop below target temperature before firing boiler', hyst_off_desc: 'Rise above target temperature before stopping boiler', temp_step: 'Target temperature step', temp_step_desc: 'Step used by the +/− buttons under the climate dial', labels_hint: 'Enter custom text or leave empty for default. The switch next to each field shows or hides that label.', reset_labels: 'Reset all labels', relay_timeout: 'Relay verification timeout (s)', relay_timeout_desc: 'Seconds to wait for physical switch confirmation before warning', min_target: 'Minimum target temperature', min_target_desc: 'Lower bound the target temperature cannot go below', max_target: 'Maximum target temperature', max_target_desc: 'Upper bound the target temperature cannot go above', relay_warning: 'WARNING: Relay state mismatch detected!', programs_title: 'Heating Schedules & Programs', eco_mode: 'Eco Mode', target_mode: 'Target', eco_temp: 'Eco temperature', quick_eco: 'Quick Eco Timer', quick_eco_desc: 'Temporary Eco mode for selected duration before returning to normal', add_program: '+ Add Program', active_prog: 'Active', use_prog: 'Use this program', delete_prog: 'Delete', all_comfort: 'All 24h Target', all_eco: 'All 24h Eco', day_night: 'Day/Night', remaining: 'remaining', off: 'Turn off', lbl_title: 'Card title', lbl_subtitle: 'Subtitle', lbl_outdoor: 'Outdoor temperature', lbl_wind: 'Wind outside', lbl_rain: 'Precipitation', lbl_humidity: 'Room humidity', lbl_scheme: 'Connection scheme', lbl_contact1: 'Contact 1', lbl_contact2: 'Contact 2', theme_section: 'THEME', theme_sched: 'Change the theme on a schedule', theme_light_from: 'Light theme from', theme_dark_from: 'Dark theme from', theme_sched_hint: 'The theme switches automatically at these times. A manual switch lasts until the next scheduled change.'}};
const SH_CLAMP = (value, min, max, fallback) => {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : fallback;
};
const SH_READ_STORE = (key) => {
  try {
    const current = localStorage.getItem(key);
    if (current !== null) return current;
    const legacyKey = SH_LEGACY_KEYS[key];
    if (!legacyKey) return '';
    const legacy = localStorage.getItem(legacyKey);
    if (legacy !== null) {
      localStorage.setItem(key, legacy);
      return legacy;
    }
    return '';
  } catch (error) { return ''; }
};
const SH_WRITE_STORE = (key, value) => {
  try { localStorage.setItem(key, value); } catch (error) { /* private mode */ }
};
const SH_GET_STORE_JSON = (key) => {
  try { const raw = SH_READ_STORE(key); return raw ? JSON.parse(raw) : {}; } catch (e) { return {}; }
};
const SH_SET_STORE_JSON = (key, val) => {
  try { SH_WRITE_STORE(key, JSON.stringify(val)); } catch (e) {}
};
class SmartHeatingCard extends HTMLElement {
  static getConfigElement(){return document.createElement('smart-heating-card-beta-editor');}
  static getStubConfig(hass){const entity=Object.keys(hass?.states||{}).find(id=>id.startsWith('climate.'))||'';return {type:'custom:smart-heating-card-beta',entity,theme:'dark'};}
  setConfig(config){if(!config||!config.entity)throw new Error('Smart Heating: вкажіть climate-ентіті / define a climate entity');this.config={...config};this._menuOpen=Boolean(this._menuOpen);this._syncMode();this._visualContact1=this._visualContact1??Boolean(SH_READ_STORE('smart-heating-card-beta-visual-contact-1',true));this._visualContact2=this._visualContact2??Boolean(SH_READ_STORE('smart-heating-card-beta-visual-contact-2',false));this._menuTab=this._menuTab||'';if(!this.shadowRoot){this.attachShadow({mode:'open'});this.shadowRoot.addEventListener('click',e=>this._onScreenClick(e));this.shadowRoot.addEventListener('change',e=>this._onScreenChange(e));this.shadowRoot.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.closest?.('.control,[data-scheme-toggle]')){e.preventDefault();e.target.click();}});}this.render();}
  /* Stage 3.11: a burst of hass updates (climate + switch + sensors) is drawn once per frame. */
  set hass(value){const previous=this._hass;this._hass=value;if(!this._shouldRender(previous,value))return;if(!this._hasRenderedOnce||typeof requestAnimationFrame!=='function'){this.render();return;}if(this._renderFrame)return;this._renderFrame=requestAnimationFrame(()=>{this._renderFrame=null;this.render();});}
  _flushRender(){if(this._renderFrame){cancelAnimationFrame(this._renderFrame);this._renderFrame=null;this.render();}}
  /* 0.8.0 perf: the card subtree is patched in place (morph) instead of being rebuilt on every Home Assistant update.
     Rebuilding re-rasterised every blur, glow and shadow and replaced the button under the finger, so taps were lost.
     Static <style> blocks stay parsed; dialogs after the card are replaced only when their own markup changed.
     Returns true when the dialogs were (re)created and need their listeners. */
  _setRootHtml(html){const root=this.shadowRoot;if(html===this._lastHtml&&root.firstChild)return false;
    const at=html.indexOf('<ha-card'),endTag=html.lastIndexOf('</ha-card>');
    const css=at>0?html.slice(0,at):'';const cardHtml=at>=0&&endTag>at?html.slice(at,endTag+10):'';const rest=cardHtml?html.slice(endTag+10):'';
    const card=root.querySelector('ha-card');
    if(!cardHtml||!card||css!==this._lastCss||!root.firstElementChild?.hasAttribute('data-sh-base')){
      root.innerHTML=html;root.firstElementChild?.setAttribute('data-sh-base','');this._partsDom={...(this._partsNext||{})};
      this._lastCss=css;this._lastCardHtml=cardHtml;this._lastRest=rest;this._lastHtml=html;this._scheduleLeftLayout(true);return true;}
    if(cardHtml!==this._lastCardHtml){
      /* 0.10.0: parts of the card whose markup did not change (background, left/right blocks, dial, bottom panel) are
         replaced by an empty stub before parsing, so only the part that really changed is parsed and patched. */
      const nextParts=this._partsNext||{},domParts=this._partsDom||{};let src=cardHtml;
      for(const k in nextParts){const h=nextParts[k];if(domParts[k]!==h)continue;const tag=/^<([a-zA-Z][\w-]*)/.exec(h);if(tag)src=src.replace(h,`<${tag[1]} data-shp="${k}" data-sh-keep></${tag[1]}>`);}
      const morphWith=html=>{const t=document.createElement('template');t.innerHTML=html;const next=t.content.firstElementChild;if(next)this._morph(card,next);};
      this._keepMiss=false;morphWith(src);if(this._keepMiss&&src!==cardHtml){this._keepMiss=false;morphWith(cardHtml);}
      this._partsDom={...nextParts};this._lastCardHtml=cardHtml;this._scheduleLeftLayout();}
    let restChanged=false;
    if(rest!==this._lastRest){while(card.nextSibling)card.nextSibling.remove();if(rest){const t=document.createElement('template');t.innerHTML=rest;root.appendChild(t.content);}this._lastRest=rest;restChanged=true;}
    this._lastHtml=html;return restChanged;}
  _morph(from,to){
    if(to.nodeType===1&&to.hasAttribute('data-sh-keep')){if(!(from.nodeType===1&&from.getAttribute('data-shp')===to.getAttribute('data-shp')))this._keepMiss=true;return;}
    if(from.nodeType!==to.nodeType||from.nodeName!==to.nodeName){from.replaceWith(to);return;}
    if(from.nodeType!==1){if(from.nodeValue!==to.nodeValue)from.nodeValue=to.nodeValue;return;}
    const fa=from.attributes,ta=to.attributes;
    for(let i=fa.length-1;i>=0;i--){const a=fa[i];if(!to.hasAttribute(a.name))from.removeAttribute(a.name);}
    for(let i=0;i<ta.length;i++){const a=ta[i];if(from.getAttribute(a.name)!==a.value)from.setAttribute(a.name,a.value);}
    const fc=[...from.childNodes],tc=[...to.childNodes];
    for(let i=0;i<tc.length;i++){if(i<fc.length)this._morph(fc[i],tc[i]);else from.appendChild(tc[i]);}
    for(let i=tc.length;i<fc.length;i++)fc[i].remove();
  }
  /* A part is one element of the card; its markup is remembered so an unchanged part is skipped on the next update. */
  _part(key,html){const m=/^<([a-zA-Z][\w-]*)/.exec(html);if(!m)return html;const tagged=m[0]+` data-shp="${key}"`+html.slice(m[0].length);(this._partsNext||(this._partsNext={}))[key]=tagged;return tagged;}
  /* Called whenever the card's DOM is changed directly (not through render), so the next render compares everything. */
  _dirtyParts(){this._partsDom={};}
  _themeTokenMap(theme){return {...SH_DESIGN_TOKENS.shared,...SH_DESIGN_TOKENS[theme]};}
  _themeTokenVars(theme){return Object.entries(this._themeTokenMap(theme)).map(([key,value])=>'--sh-'+key.replace(/[A-Z]/g,m=>'-'+m.toLowerCase())+':'+value).join(';')+';';}
  _applyThemeToCard(theme){
    const card=this.shadowRoot?.querySelector('ha-card');if(!card)return;this._dirtyParts();
    const resolved=theme==='light'?'light':'dark';
    /* 0.10.0: the theme changes in one frame. The old 0.45 s colour/shadow transitions repainted every blurred glass
       layer on each animation frame, which made the switch stutter on tablets. */
    card.classList.add('sh-theming');if(this._themingT)clearTimeout(this._themingT);this._themingT=setTimeout(()=>{this._themingT=null;card.classList.remove('sh-theming');},120);
    card.classList.toggle('sh-theme-dark',resolved==='dark');card.classList.toggle('sh-theme-light',resolved==='light');
    for(const [key,value] of Object.entries(this._themeTokenMap(resolved)))card.style.setProperty('--sh-'+key.replace(/[A-Z]/g,m=>'-'+m.toLowerCase()),value);
    const bg=card.querySelector('.sh-bg');if(bg){const scene=this._bgScene(resolved);bg.style.setProperty('--bgimg',`url(${scene.img})`);bg.style.setProperty('--bgdim',String(scene.dim));}
    const button=card.querySelector('[data-theme-toggle]');if(button){const label=resolved==='dark'?'Switch to light theme':'Switch to dark theme';button.setAttribute('aria-label',label);button.title=label;const svg=button.querySelector('svg');if(svg)svg.innerHTML=resolved==='dark'?'<path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/><circle cx="12" cy="12" r="3.5"/>':'<path d="M20.5 14.7A8.5 8.5 0 0 1 9.3 3.5 8.5 8.5 0 1 0 20.5 14.7Z"/>';}
  }
  get hass(){return this._hass;}
  _startClock(){
    if(this._clockTimer)return;
    this._tickClock();
    this._clockTimer=setInterval(()=>this._tickClock(),10000);
  }
  _stopClock(){
    if(this._clockTimer){
      clearInterval(this._clockTimer);
      this._clockTimer=null;
    }
  }
  connectedCallback(){
    if(typeof document==='undefined'||!document.hidden){
      this._startClock();
    }
    this._onVisibilityChange=()=>{
      this._syncPaused();
      if(typeof document!=='undefined'&&!document.hidden){
        this._startClock();
        if(this._pendingRender){
          this._pendingRender=false;
          this.render();
        }
      } else {
        this._stopClock();this._flushSends();
      }
    };
    if(typeof document!=='undefined'){
      document.addEventListener('visibilitychange',this._onVisibilityChange);
    }
    try{
      this._observer=new IntersectionObserver((entries)=>{
        for(const entry of entries){
          this._isLowVisibility=entry.intersectionRatio<0.1;
          this._syncPaused();
          if(!this._isLowVisibility){
            this._startClock();
            if(this._pendingRender){
              this._pendingRender=false;
              this.render();
            }
          } else {
            this._stopClock();
          }
        }
      },{threshold:[0,0.1,1.0]});
      this._observer.observe(this);
    }catch(e){}
    try{if(typeof ResizeObserver==='function'){this._lbResize=new ResizeObserver(()=>{this._syncScale();this._scheduleLeftLayout(true);});this._lbResize.observe(this);}}catch(e){}
    try{if(typeof matchMedia==='function'&&!this._mq){this._mq=matchMedia('(max-width:780px), (orientation:portrait)');this._onMq=()=>{if(this._syncMode())this.render();};this._mq.addEventListener?.('change',this._onMq);}}catch(e){}
    this._syncMode();this._syncScale();this._syncLite();
  }
  /* D6: the landscape layout is drawn on a fixed 1280 px design canvas and scaled to the card width,
     so the editor preview and the dashboard show identical proportions, text sizes and positions. */
  _syncScale(){const w=this.getBoundingClientRect?.().width||0;if(!w)return;const k=Math.round(w/SH_CANVAS_W*10000)/10000;if(k!==this._shK){this._shK=k;this.style.setProperty('--sh-k',String(k));}const mk=Math.round(w/SH_MOBILE_W*10000)/10000;if(mk!==this._shMK){this._shMK=mk;this.style.setProperty('--sh-mk',String(mk));}}
  /* 0.8.0: phone layout. `layout: mobile | wide | auto` (auto = narrow or portrait screen). Returns true when the mode changed. */
  _wantMobile(){const l=String(this.config?.layout||'auto').toLowerCase();if(l==='mobile')return true;if(l==='wide'||l==='desktop')return false;try{return typeof matchMedia==='function'&&matchMedia('(max-width:780px), (orientation:portrait)').matches;}catch(e){return false;}}
  _syncMode(){const m=this._wantMobile();this.classList.toggle('sh-m',m);if(m===this._mobile)return false;this._mobile=m;this._lbPaths={};this._rbPaths={};this._lbMeta={};return true;}
  /* D6: inside the card editor preview the heavy effects (blur, glow animations, transitions) are switched off. */
  set preview(v){this._preview=Boolean(v);this._syncLite();}
  get preview(){return Boolean(this._preview);}
  _inEditor(){let n=this;for(let i=0;i<12&&n;i++){const tag=(n.tagName||'').toLowerCase();if(tag==='hui-card-preview'||tag==='hui-dialog-edit-card'||tag==='hui-card-element-editor')return true;n=n.parentNode||n.host;}return false;}
  _syncLite(){const lite=this._preview||this._inEditor();this.classList.toggle('sh-lite',lite);}
  /* Stage 3.5: CSS animations (flame, dots, alerts) stop while the card is not visible. */
  _syncPaused(){const hidden=(typeof document!=='undefined'&&document.hidden)||Boolean(this._isLowVisibility);this.classList.toggle('sh-paused',hidden);}
  disconnectedCallback(){
    this._stopClock();this._flushSends();
    if(this._renderFrame){cancelAnimationFrame(this._renderFrame);this._renderFrame=null;}
    if(this._onVisibilityChange&&typeof document!=='undefined'){
      document.removeEventListener('visibilitychange',this._onVisibilityChange);
      this._onVisibilityChange=null;
    }
    if(this._observer){this._observer.disconnect();this._observer=null;}
    if(this._lbResize){this._lbResize.disconnect();this._lbResize=null;}
    if(this._mq&&this._onMq){this._mq.removeEventListener?.('change',this._onMq);this._mq=null;this._onMq=null;}
    if(this._lbFrame&&typeof cancelAnimationFrame==='function'){cancelAnimationFrame(this._lbFrame);this._lbFrame=null;}
  }
  getCardSize(){return 9;}
  /* Re-render only when a watched entity actually changed: `hass` is replaced on every state update in HA. */
  _watchedEntities(){return [this.config?.entity,this.config?.switch_1,this._hass?.states?.[this.config?.entity]?.attributes?.switch_1,this.config?.switch_2,this._hass?.states?.[this.config?.entity]?.attributes?.switch_2,this.config?.weather,this.config?.humidity,this.config?.outdoor_temperature,this.config?.wind,this.config?.precipitation,this.config?.signal_entity,this._signalAuto?.id].filter(Boolean);}
  /* Stage 3.3: the climate entity re-renders on any change; for the other entities only what the card shows counts
     (a Zigbee relay or sensor also reports linkquality, voltage etc. without a visible change). */
  _shownFields(id){if(id===this.config?.weather)return ['temperature','wind_speed','wind_speed_unit','precipitation'];if(id===this.config?.wind)return ['unit_of_measurement'];if(id===this.config?.signal_entity||id===this._signalAuto?.id)return ['unit_of_measurement'];return [];}
  _shouldRender(previous,next){if(!previous||!next||!this.config)return true;const climate=this.config.entity;return this._watchedEntities().some(id=>{const a=previous.states?.[id],b=next.states?.[id];if(a===b)return false;if(id===climate||!a||!b)return true;if(a.state!==b.state)return true;return this._shownFields(id).some(k=>a.attributes?.[k]!==b.attributes?.[k]);});}
  /* 0.8.0: theme schedule (settings → Theme). Stored per browser like the manual theme switch. */
  _themeSched(){const v=SH_GET_STORE_JSON(SH_THEME_SCHED_KEY);const ok=t=>/^\d{2}:\d{2}$/.test(String(t||''));return {enabled:v.enabled===true,light:ok(v.light)?v.light:'07:00',dark:ok(v.dark)?v.dark:'20:00'};}
  _saveThemeSched(patch){const next={...this._themeSched(),...patch};SH_SET_STORE_JSON(SH_THEME_SCHED_KEY,next);return next;}
  _scheduledTheme(sched,now=new Date()){const mm=t=>{const [h,m]=String(t).split(':').map(Number);return h*60+m;};const L=mm(sched.light),D=mm(sched.dark),m=now.getHours()*60+now.getMinutes();if(L===D)return null;return (L<D?(m>=L&&m<D):(m>=L||m<D))?'light':'dark';}
  _currentTheme(){const saved=SH_READ_STORE(SH_THEME_KEY);return saved==='dark'||saved==='light'?saved:(this.config?.theme==='light'?'light':'dark');}
  _setTheme(next,notify){SH_WRITE_STORE(SH_THEME_KEY,next);this.config={...this.config,theme:next};this._applyThemeToCard(next);if(notify)this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:this.config},bubbles:true,composed:true}));}
  /* A manual switch is kept until the schedule reaches its next change time. */
  _applyThemeSchedule(force){const sched=this._themeSched();if(!sched.enabled){this._schedPeriod=null;return;}const want=this._scheduledTheme(sched);if(!want)return;if(!force&&want===this._schedPeriod)return;this._schedPeriod=want;if(this._currentTheme()!==want)this._setTheme(want,false);}
  _tickClock(){this._applyThemeSchedule(false);if(!this.shadowRoot||(typeof document!=='undefined'&&document.hidden))return;const lang=this._language(),locale=SH_DICT[lang]?.locale||'uk-UA',now=new Date();const date=this.shadowRoot.querySelector('.clock .date'),time=this.shadowRoot.querySelector('.clock-time');if(date)date.textContent=now.toLocaleDateString(locale,{weekday:'short',day:'2-digit',month:'long',year:'numeric'}).toUpperCase();if(time)time.textContent=now.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'});this._dirtyParts();const rt=this.shadowRoot.querySelector('.rb-time'),rd=this.shadowRoot.querySelector('.rb-date');if(rt)rt.textContent=this._rbTime(locale,now);if(rd)rd.textContent=this._rbDate(locale,now);}
  _language(){const saved=SH_READ_STORE(SH_LANG_KEY);if(saved)return saved;
    if(this.config?.language)return this.config.language;
    const hl=this._hass?.locale?.language||this._hass?.language;
    if(hl)return hl.toLowerCase().startsWith('uk')?'uk':'en';
    return 'en';}
  /* User-chosen step for the dial's +/- buttons; falls back to the climate
     entity's own target_temp_step, then to the historical 0.5 default. */
  _tempStep(){const v=Number(SH_READ_STORE(SH_TEMP_STEP_KEY));return Number.isFinite(v)&&v>0?Math.min(2,Math.max(.1,v)):null;}
  state(id){return id&&this._hass?.states[id];}
  _contact1EntityId(){const a=this.state(this.config?.entity)?.attributes||{};return a.switch_1||this.config?.switch_1||'';}
  attr(name,fallback='—'){const id=this.config?.[name],s=this.state(id);return s&&!SH_UNAVAILABLE.includes(s.state)?s.state:fallback;}
  _unitOf(name){const id=this.config?.[name],s=this.state(id);return s?.attributes?.unit_of_measurement||'';}
  _weatherValues(){const weather=this.state(this.config?.weather);const a=weather?.attributes||{};const unavailable=!weather||SH_UNAVAILABLE.includes(weather.state);const value=(v,fallback='—')=>v!==undefined&&v!==null&&v!==''?v:fallback;return {state:unavailable?'—':weather.state,temperature:value(a.temperature),wind:value(a.wind_speed),windUnit:value(a.wind_speed_unit,''),precipitation:value(a.precipitation)};}

  _autoSignalEntity() {
    const entity = this.config?.entity;
    if (!entity || !this._hass?.states) return null;
    if (this._signalAuto && this._signalAuto.entity === entity && (this._signalAuto.id === null || this._hass.states[this._signalAuto.id])) {
      if (this._signalAuto.id !== null || this._signalAuto.count === Object.keys(this._hass.states).length) return this._signalAuto.id;
    }
    const base = entity.split('.')[1] || '';
    let found = null;
    for (const [id, st] of Object.entries(this._hass.states)) {
      if (id.startsWith('sensor.') && (id.includes(base) || base.includes(id.replace('sensor.', ''))) && (id.includes('rssi') || id.includes('wifi') || id.includes('signal')) && !isNaN(parseFloat(st.state))) { found = id; break; }
    }
    this._signalAuto = { entity, id: found, count: Object.keys(this._hass.states).length };
    return found;
  }
  _getSignalInfo(c, a) {
    let val = null;
    let unit = 'dBm';
    if (this.config.signal_entity && this._hass?.states[this.config.signal_entity]) {
      const s = this._hass.states[this.config.signal_entity];
      val = parseFloat(s.state);
      unit = s.attributes.unit_of_measurement || 'dBm';
    } else {
      const candidates = ['signal_strength', 'rssi', 'wifi_signal', 'wifi_strength', 'signal', 'linkquality'];
      for (const k of candidates) {
        if (a && a[k] !== undefined && a[k] !== null && a[k] !== '') {
          val = parseFloat(a[k]);
          break;
        }
      }
    }
    if (val === null || isNaN(val)) {
      // Auto-detect a related wifi sensor once per climate entity (not on every render).
      const sid = this._autoSignalEntity();
      const s = sid ? this._hass.states[sid] : null;
      const parsed = s ? parseFloat(s.state) : NaN;
      if (!isNaN(parsed)) {
        val = parsed;
        unit = s.attributes.unit_of_measurement || 'dBm';
      }
    }
    if (val === null || isNaN(val)) {
      return { bars: 4, color: '#10b981', title: `${this._t('signal')}: 100% (OK)` };
    }
    let bars = 4;
    let color = '#10b981';
    if (val < 0) {
      // RSSI in dBm
      if (val >= -55) { bars = 4; color = '#10b981'; }
      else if (val >= -67) { bars = 3; color = '#06b6d4'; }
      else if (val >= -80) { bars = 2; color = '#f59e0b'; }
      else if (val >= -90) { bars = 1; color = '#ef4444'; }
      else { bars = 0; color = '#64748b'; }
    } else if (val <= 4) {
      // Direct bar count (0-4)
      bars = Math.max(0, Math.min(4, Math.round(val)));
      color = bars >= 4 ? '#10b981' : (bars === 3 ? '#06b6d4' : (bars === 2 ? '#f59e0b' : (bars === 1 ? '#ef4444' : '#64748b')));
    } else {
      // Percentage 0..100
      if (val >= 75) { bars = 4; color = '#10b981'; }
      else if (val >= 50) { bars = 3; color = '#06b6d4'; }
      else if (val >= 25) { bars = 2; color = '#f59e0b'; }
      else if (val > 0) { bars = 1; color = '#ef4444'; }
      else { bars = 0; color = '#64748b'; }
    }
    return { bars, color, title: `${this._t('signal')}: ${val} ${unit}` };
  }

  _getPrograms() {
    let p = null;
    const attrProgs = this.state(this.config?.entity)?.attributes?.programs;
    if (!this._scheduleOpen && attrProgs && typeof attrProgs === 'object' && Object.keys(attrProgs).length > 0) {
      p = { ...attrProgs };
      this._progsList = p;
    } else if (this._progsList && typeof this._progsList === 'object' && Object.keys(this._progsList).length > 0) {
      p = { ...this._progsList };
    } else if (attrProgs && typeof attrProgs === 'object' && Object.keys(attrProgs).length > 0) {
      p = { ...attrProgs };
      this._progsList = p;
    } else {
      p = SH_GET_STORE_JSON(SH_PROG_KEY);
      if (p && typeof p === 'object' && Object.keys(p).length > 0) {
        this._progsList = { ...p };
      }
    }
    if (!p || typeof p !== 'object') p = {};
    if (!p.P1) {
      p.P1 = {
        name: 'P1',
        hours: [0, 0, 0, 0, 0, 0, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 0]
      };
    }
    Object.keys(p).forEach(k => {
      if (k.startsWith('P') && p[k] && typeof p[k] === 'object') {
        if (!p[k].name) {
          p[k].name = k;
        }
      }
    });
    return p;
  }
  _getActiveProgram() {
    const attrs = this.state(this.config?.entity)?.attributes;
    if (attrs && 'active_program' in attrs) {
      const ap = attrs.active_program;
      if (!ap || ap === 'none' || ap === 'off' || ap === 'None') return '';
      return String(ap);
    }
    const s = SH_READ_STORE(SH_ACTIVE_PROG_KEY);
    return (!s || s === 'none' || s === 'off' || s === 'None') ? '' : s;
  }
  _getEcoTemp() {
    const v = parseFloat(SH_READ_STORE(SH_ECO_TEMP_KEY));
    return Number.isFinite(v) ? v : 18.0;
  }
  _getEcoTimerUntil() {
    const v = parseInt(SH_READ_STORE(SH_ECO_TIMER_KEY), 10);
    return Number.isFinite(v) ? v : 0;
  }
  _getRelayTimeout() {
    const v = parseFloat(SH_READ_STORE(SH_RELAY_TIMEOUT_KEY));
    return Number.isFinite(v) ? v : 10.0;
  }
  _getMinTarget() {
    const v = parseFloat(SH_READ_STORE(SH_MIN_TARGET_KEY));
    return Number.isFinite(v) ? v : 16.0;
  }
  _getMaxTarget() {
    const v = parseFloat(SH_READ_STORE(SH_MAX_TARGET_KEY));
    return Number.isFinite(v) ? v : 30.0;
  }

  _t(key){const lang=this._language();return SH_DICT[lang]?.[key]??SH_DICT.uk[key];}
  safe(x){return String(x).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]));}
  /* A render failure must never escape into Home Assistant (it would show the generic "Configuration error" and hide the cause). */
  render(){try{this._render();}catch(err){console.error('Smart Heating card: render failed',err);this._renderError(err);}}
  _renderError(err){if(!this.shadowRoot)return;const lang=this._language();const msg=SH_DICT[lang]?.render_error??SH_DICT.uk.render_error;this.shadowRoot.innerHTML=`<ha-card><div style="padding:16px;font:14px/1.4 Arial,Helvetica,sans-serif;color:#ef4444"><b>${this.safe(msg)}</b><br><small style="color:#94a3b8">${this.safe(err?.message||err)}</small></div></ha-card>`;}
  _renderHeader(view) {
    const {powerIcon,date,time,signalInfo,isLabelOn,getLabel,activeProgId,ecoTimerActive,currentSlotIsEco,ecoTemp,targetStr}=view;
    return this._part('hdr',`<div class="header-shell"><div class="group-header"><div class="brand"><div class="flame brand-icon"><img src="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAEAAAABACAYAAACqaXHeAAAPRklEQVR42u1be5CU1ZX/nXtvP+fFvAAVUERQwQQfkEdFtwdfywLiKz1brjG7FR+sZi1JYiVuxaSn3S1Xgyura20WtWJWYxK7jahxoyEpZyYSfCy6ShBQxI0oD3nNMI/u/r7v3nP2j6+7ZyBVqWSEAZSv6puvq3v6cX7n9/udc8/tBo4eR4+jx6E40jnRR1EQIYjQJytgAJf+7PWxV6zccmXl7kxG1CcKgHRubfTi/xn88IuvF3889557YgCQkU8YCAtfKXResUUk/VrphXnPrB1/qEAY9TfMAGXNG9heOErEzk4ce+LzFy//3cQsEY82CKMOQAcgAEDESilo1+88E0+cqiec9OyCpze0ZAEZTWMcbQCIiCSdyUUVu2NhASKK2D5nozXxGdGmiY9lOjoonYdClSkfJwBEAACDs2cco5WZyAFAAiKljN/LQaQpee7rbV+/Ld9OLp0bHSmMKgCpri4NEYo1jpsdqYvGwOyIQCQAASbog6Oamlsu/dXW2WUQ9McKgLE72wREAhO9jDRABKkwnYgIjmGM1k7V3y0iNP3N0C8+HgBkMiqfBl/01JpxysTmuUEBRHQYoQAkAKCDAWZdW3P2gue2p7JZ4oPNglEDINXWoUAk0dYJVycaog3sxIooEhFItT0gKAKrCASx2q+Mxucyo5X9tjYwOle3IFFzU1BggUCFoVPZHKtcUK4IUohcMPeRl+rz7dQHkbJTHKEMSLV1qCwRN8Wn/lO8ITqWfWEAisohSznyshIUByw6Fh2vGo89HQDKZfHIlEBaRHfPIbvghQ/PjtYnr7N9cAKo4UFDhm4iRMbpGEGb2pkAsKP14PUEBxcAEZoOyMIn19fF6+p/QMoox46IiKoRlaOm4TG6kBVOx8Yf0VUg1QWdJWIz4bhlsYb4VFd0TpFSlcCrBCj/oaGiCDAgtpQ8Yk0wJWK6iezFL+2+Odlcd4XfxxZERkSqwQ+v8uFsJHyAVPgYw7QCwNi2g9cPHBQGpDrLwb+w7aJkU9OSYBAWEtbzfbI+DIQqMEIQAYGBiIlOBoAcwEcMAOlcaHoLuz44I9bS/CNxYLEu7Pv2zzpLGPew+yikhxIPEKjpc3OvtRLRQVshHlAAMpmMyrcrd9Gv14yLNbcs15FIvfMdQPsFX6GB1gSiqu6HMYOcZRerjY6JJCfNr/jJ4e0BIrQOoLOO3RaJtUzJRepix9te55QiLVw2vWEnFIECvx+iEoA2qEqgqhESC0ikZnE6nX4EOyGAUKVnPuwYkOqCzhO5iWcu+bd4S/Iv7F5nSZGuanyfsifO1JA4r/chtsH/mjiJQBhUrgICEEgFBXamNj6z8KX/XJxvJ3fWslfNYSmBqu5f3pFOttTfEPSyJSIj+2R0OFuIICDxgsfY876vYiAwmCoyJ0DCFlkFg3BI1v/zvPz7n3110awglek0hxUAmYyoXBq8cOX6Y+N1Df8hARj8R15XhFVUkdfnbXH+9tff+e2vHh3cVdpgEtqwiAOoUgkAUiTWEcTEbaL18S8sWz2pOzvHptM5fdgAsK4jHHNFkhPujdZFW1zJCREpQlmtw2s+AyLEKgYir/DAMwtnFdZl231voO9qZ60jDQjzkGgEIFLKeexMLDYhecyMZy7MbW7K5//a4QDtJXykF0mL6DyRW/ji9oWxxtrLg73sQKRZpJzBfV1fWARGKb8/2EO7N38fIpRZK9EVC8atKu3Zu9gklIbStvrkcllQRJoLbCPJ+KdspPmpVOYH8UxHdQ19iAAQoTwgn8utSkRqGpaAy9Pc4aY3fLETNjnOJKFUYe8dyy8/fUc6D5U9jXyI0LMXtdxX3Nm/JFKHiLBYqTYH4XJZABP0ORutS56tZlz+QJaIUx1d+pABkOqCBhEfM2Xql5NN8WlcYK5Qv8pg2Sf7ztQqE+wurPpU131LMyIm305836b3zr79lVeaMiLqv+fVf7Owu/CgrtdGXAgCs4CrJkrG9rKNNtR9ac7DO6/vzs6xH3ViNGIAutvg0rm1UaNrFrMXmjY4ZD3JMP0LIE6EjCYuBX1U2PZ32extds/GjRqAuPqGL9ZPnvZoloivWy2RX8ytuba4Z/BRU68NMyz2qSIEiGg3yEzJhrtSD28+KZ8Gf5S9RTVS7YNIihObzovUJ06x4YQnzASXz+EAKHIqAuX6+65+4sKTNqZzrM+ZOtWGS19uaGod85d3/t/2b9w/i4LrVkvkl/Nrryr1DvzC1CnDLK66YA69gdgXMbFIUqhhCYgEHYfIBGOx2nZlQoJX9foH9BcbrVPG7t5z+/I5LY+nOsXk2onbAf5aLpcQZebsHbScaG688182vt92/ywK0iLKbXnrb0p7S79Tca2ZhaWCqwAQ0kE/s4klLz73gc2fyRJxOjey0jgCAITyRC71UGecdLTNFkHCUMKAsOzT7jonLlKrjd09+PMn5jR/uzIdyosoEMnEz6fmJxvrji8WAmaKaKpv+uG3Nm1qmA7QrxfN2tuz4/dp6wcDZDTEsVSZFYLMKmooiI75+zIvR4cBmVDtaDp52nSl9fFcYoGQKmemGjw7YR3T2u/33kn6O79crhpcKV2pTMZQPHlrYCECUqUBz8XGJI9PUONdWSJ749sSW33NqW8Fff03UwRKQFz1gbAKaVcCFEXnnb9sdUO+ndxIyuKfDUBXV1f5OdFTTdyQsLCURSAsYbPDIkprYbaB69ly5X/NmdybzkOBSJa9CtNO5OZ+5YZb4421Mwf7S2xJKSZSgz2BM/W1V39n4wef//dp5KXXSrTryuZlXu/gizqutABuqKUmYp9ZRWLjAjXujJEOT0cggbYwASYxBao81JX9V3vEOgnN/f23PTl3yiupTjH5dnIZEbNoFgXZt9+7IN445rsDfb5jQDkBHIgsCxCJUGDG3CkCaiyF4QbBwHesZYiAOFw2gcP3YhjAofaMkQ5PR26CbOtpv2anrFGnY0r5PaU3WjbccmdZ9y4torNE9h/XvXNaYtzYn1pRCHynHBRZBpwQWEgP9lmO1Nacc8uGban7Z1GQ6RSz8qrxz9uC94aKKhUyjsqAl4en0BNGvQoQmKqa5KGe3zEIBOLCnsz9i+4PkAcymQzlidzi1euOqRk3/mmJxJu8YiBOKQpYYAVwAlgQBMISgXgmeR0AvFyEBiDi/CdIh+a3P+gGfi0AjN35588ORwyAiLblG+Hn4ND4VEwpv7e4JtKz+BmUV4rrOjroa6tWJRomTnzK1NZMLvQVnSWlgnLmnRAsA44F1kEX+oUCFZt/Q+fL45+bRx4AuGL/iqDgREB6eJtMAJiVA4Adb46mBLxgqwvKQ0wum6AQkwbA3o/y7XmXaoNqB1SeyMWPm3ZvrKV2dn9P0TIpHQhghRBeAYvyVYg83zmqjdWXmk88r+x36Ol//23ruR5SioRFpNJ1AtCkdw2zp4MLQGVEbZ23nn1AGIqrACjtDzhHAz0rAGBs65sqT+QWb9o2P9LSfE3/Ls8yyISaR5X6gQABE3xH8ITgC8QHxFI0BQBpZr3uG7/sZQ62QA3rswQkDBjx1pVL1MEHIN/RIQCQKPascQW/X5RSYIiwCGkQB3an+3DNuwAwfcYMm161KkGx5F2BgwSOVYXyQ9QnBI7gM+BxePWZyPNBRTLTh945yyDqJxpWeYh0ULQWpcKakABtfPAlkM1yRkTlF5y2PWD7iolBRIRFIKQAuGDb09dcMpDqFJMl4pbmE/4q3lh/SmmgxAylbDXj4elXrhUQHOA7Ic8HrMP4uffcE8tTqHFwuKUYjkWFlSEhaze4Jx56GyKUzRKPigd0dYXP06VCXhFImIb6ACAAIG1lPUo8caklCIOkmvFKwA7wmeCX7wtPQsBEfgA4ijbx7EtrKktB52ySXbjoZCFWEZCC91h3d9amOqBHrQx2tyGc3b3/7uOlPd4uZZQShogFhFVNJpNRWcABgChzSuCDLEuYfUaV8j5XQKgwIawGFTAsoFXcaACYmelsIIocxy6Eg5RSwUAwiOKOHwJA9wh3j0ZWBYgknWP95N9+drdXKi5RcZAwMQcAJDLhtZPntoJIpqczUd9JvW/LmXWEwA0FG9I+vC/gsCJU5QHAd1wsvvdhAADxxkmTlNbNEgiEwToBRUFpWfdN0z5I50RjBPT/SGWwMojQ3qb7/J7SRhVTEec5q6KmwU9MOBUQat3RxVbgWalQGwhEIRAKs11x/6osqmwQq4DAue1jf3x7P0Aw8cZzIkmjhcVXWmsZ8HbW+O/cgYyo/JsdI94sGXkfQCTrZoCeWTirEOzdea1YC1KalSEoUzcfIOnu7rbs6D2nIJZJqnp3Qz4QZn9IBj4TfCEOFMRa3pDP5x0gsCqaliC0Gh0BmaB30XM3nbkzPQOEbJZHHwAAle/yPXfZpG6/d+/XTQJRVwRDxa+Y+8hL9chkVFAKVgQA+UwS8FDAnqPQ8SuZr/iCE3gO5AvI+n43RGjmvZs/Q5HoF2yRg0itinF/353PXz9+eTonOt9O7pDuC+TbyaU6xTx3ScvSwo7d31MGSidjx0li2leRzXJpa//PBnd5vYE2yrciofuXgXDDss5SZoWINYqKPd6eeN/e5SCSWKTx29pEjEmoiNtbePCF6xtuSWXE5Ns/+rb5Adlc6J4Dl86JXnFZy7f8PT23ggFVU/fdOQ+uP/npC4/fWhwsLJUElOdgyxku+wGGJODC02NYl4SSYmFp94LJ28+4e9tFprZ2ITEgA33fW7mo5lpkRHV3wB2IjdIDuedO6ZyofDu583+y67Joc/0y58lg3G49/alLJ/ee/9rAb0xrzTnebueLIMIgYgFcGQjHIpYpkAYV5d3Fl9edk/zczKXrT4g3TFlvFAZpoPfGlf8w9ieZjKhsduiblYcTANWN0nw7uXP/9a3jzNRJS+1gcEIdXPvWEwf74/GWZ3VDbLbXAzCz5cqagAEHMtRAcL2lN2TAP69xPbVSzPxcxfFG8O5bN7+cPeP3B0LzBx2A4SAAwIUPb79ABcFpsmntT7edckxf4pTJd7ho8mqVMAkuL4YcA8Fg4JHzHml69/VvNmxGY3/d5Kt0pPbFzkVjVuz/mkfGIULDf/2RyuRqK7fPWvnelDNf6v3qp3/be/f0F3bfM31V742f/s0H0yqPX3L7E83DXkchkzlyf0+UzuV0dVorQn90K0tE/cn/ezhL4E+YratU274VqLsLPKydJeDgf1X+6HH0OHrg/wFOIUeA710/twAAAABJRU5ErkJggg==" alt="" style="width:20px;height:20px;filter:drop-shadow(0 0 5px #0284c799)" /></div><div class="brand-name"><b style="${isLabelOn('title')?'':'visibility:hidden'}">${this.safe(getLabel('title',this.config.title||'HEAT'))}</b><small style="${isLabelOn('subtitle')?'':'visibility:hidden'}">${this.safe(getLabel('subtitle','GAS BOILER'))}</small></div>${powerIcon}</div><div class="clock"><span class="date">${date}</span><strong class="clock-time">${time}</strong></div><span class="signal" title="${signalInfo.title}">
<i style="${signalInfo.bars >= 1 ? `background:${signalInfo.color};box-shadow:0 0 5px ${signalInfo.color}88;opacity:1` : 'opacity:0.25;background:#64748b;box-shadow:none'}"></i>
<i style="${signalInfo.bars >= 2 ? `background:${signalInfo.color};box-shadow:0 0 5px ${signalInfo.color}88;opacity:1` : 'opacity:0.25;background:#64748b;box-shadow:none'}"></i>
<i style="${signalInfo.bars >= 3 ? `background:${signalInfo.color};box-shadow:0 0 5px ${signalInfo.color}88;opacity:1` : 'opacity:0.25;background:#64748b;box-shadow:none'}"></i>
<i style="${signalInfo.bars >= 4 ? `background:${signalInfo.color};box-shadow:0 0 5px ${signalInfo.color}88;opacity:1` : 'opacity:0.25;background:#64748b;box-shadow:none'}"></i>
</span></div><div class="line"></div></div>`)+this._renderProgramPill(view);
  }
  _renderProgramPill(view){const {activeProgId,ecoTimerActive,currentSlotIsEco,ecoTemp,targetStr}=view;
    return `${(activeProgId || ecoTimerActive) ? `<div class="program-pill" style="position:absolute;top:10px;left:50%;transform:translateX(-50%);display:inline-flex;align-items:center;gap:5px;background:#0f181eb8;border:1px solid ${currentSlotIsEco ? '#10b981' : 'var(--orange)'};border-radius:12px;padding:2px 8px;font-size:10px;color:#e2e8f0;backdrop-filter:blur(6px);z-index:10;box-shadow:0 2px 6px #000a"><span style="width:6px;height:6px;border-radius:50%;background:${currentSlotIsEco ? '#10b981' : 'var(--orange)'};box-shadow:0 0 6px ${currentSlotIsEco ? '#10b981' : 'var(--orange)'}"></span><b>${ecoTimerActive ? 'ECO' : activeProgId}</b> <span style="color:#94a3b8;font-size:9px">${currentSlotIsEco ? ('ECO ' + ecoTemp + '°C') : ('TARGET ' + targetStr + '°C')}</span></div>` : ''}`;
  }
  /* D4: the weather metrics now live in the left column (_renderLeftColumn); the empty rail keeps the grid columns. */
  _renderWeatherRail(view) {
    return `<div class="side group-weather lb-placeholder" aria-hidden="true"></div>`;
  }
  _lbNum(key){const v=Number(this.config?.[key]);return Number.isFinite(v)?v:(Number.isFinite(Number(SH_DEFAULTS[key]))?Number(SH_DEFAULTS[key]):0);}
  /* D4: five glass blocks on the left. Their right edge is a concentric arc around the dial (see _layoutLeft). */
  _renderLeftColumn(view,keys,extra) {
    const {powerIcon,outdoorVisible,outdoor,isLabelOn,getLabel,tr,windVisible,wind,rainVisible,rain,rainIcon,outageStatus}=view;
    const c=this.config||{},N=k=>this._lbNum(k),cl=(k,lo,hi)=>SH_CLAMP(N(k),lo,hi,SH_DEFAULTS[k]);
    const paths=this._lbPaths||{};
    const block=(key,visible,inner)=>{const d=paths[key];const pv=`--lb-h:${cl('lb_'+key+'_h',20,400)};--lb-x:${N('lb_'+key+'_x')};--lb-y:${N('lb_'+key+'_y')};--lb-s:${SH_CLAMP(N('lb_'+key+'_s'),.25,4,1)};--lb-ts:${SH_CLAMP(N('lb_'+key+'_ts'),.3,3,1)};--lb-vs:${SH_CLAMP(N('lb_'+key+'_vs'),.3,3,1)}`;
      if(keys&&!keys.includes(key))return '';const meta=(this._lbMeta||{})['l'+key]||'';
      return `<div class="lb lb-${key}${d?' lb-shaped':''}" data-lb="${key}" style="${pv}${meta}${visible?'':';display:none'}"><div class="lb-glass"${d?` style="clip-path:path('${d}')"`:''}></div><svg class="lb-edge" aria-hidden="true"><defs><linearGradient id="lbs-${key}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" class="lb-s0"/><stop offset="1" class="lb-s1"/></linearGradient><filter id="lbb-${key}" x="-.15" y="-.3" width="1.3" height="1.6"><feGaussianBlur stdDeviation="6"/></filter><mask id="lbm-${key}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="900" height="600"><rect x="-60" y="-60" width="900" height="600" fill="#fff"/><path class="lb-p" d="${d||''}" fill="#000"/></mask></defs><path class="lb-p lb-sh" d="${d||''}" filter="url(#lbb-${key})" mask="url(#lbm-${key})" transform="translate(0 5)"/><path class="lb-p lb-line" d="${d||''}" stroke="url(#lbs-${key})"/></svg><div class="lb-in">${inner}</div></div>`;};
    const flame=`<svg class="lb-flame" viewBox="0 0 64 80" aria-hidden="true"><defs><linearGradient id="lbf-o" x1=".2" y1="1" x2=".6" y2="0"><stop offset="0" stop-color="#e8381a"/><stop offset=".45" stop-color="#ff6a1a"/><stop offset=".8" stop-color="#ff9a22"/><stop offset="1" stop-color="#ffc24a"/></linearGradient><linearGradient id="lbf-i" x1=".5" y1="1" x2=".5" y2="0"><stop offset="0" stop-color="#ffd27a"/><stop offset="1" stop-color="#ff9b2e"/></linearGradient></defs><path fill="url(#lbf-o)" d="M33 2C35 15 46 21 52 33c6 11 6 25-2 35-5 7-12 10-18 10-11 0-22-6-26-18-4-11 0-22 6-30 1 5 3 9 7 11-1-10 2-18 8-24 5-5 8-10 8-15Z"/><path fill="url(#lbf-i)" d="M32 74c-7 0-13-5-13-13 0-7 4-11 8-16 1 4 3 6 6 7-1-6 1-11 5-15 1 6 4 9 7 13 3 4 4 8 2 13-2 7-8 11-15 11Z"/><path fill="#2a1408" opacity=".55" d="M32 70c-4 0-7-3-7-8 0-4 2-7 5-10 0 3 2 5 4 5-1-4 1-7 3-9 1 4 3 6 4 9 1 3 1 6-1 9-2 3-5 4-8 4Z"/></svg>`;
    const heat=`<div class="lb-tile">${flame}</div><div class="lb-brand"><b style="${isLabelOn('title')?'':'visibility:hidden'}">${this.safe(getLabel('title',c.title||'HEAT'))}</b><small style="${isLabelOn('subtitle')?'':'visibility:hidden'}">${this.safe(getLabel('subtitle','GAS BOILER'))}</small></div>${powerIcon?`<div class="lb-power">${powerIcon}</div>`:''}`;
    const metric=(key,icon,label,value)=>`<div class="lb-well">${icon}</div><div class="lb-txt"><label style="${isLabelOn(key)?'':'visibility:hidden'}">${this.safe(getLabel(key,tr(key)))}</label><strong>${value}</strong></div>`;
    const ico=p=>`<svg class="lb-ico" viewBox="0 0 32 32" aria-hidden="true">${p}</svg>`;
    const tIcon=ico('<path d="M13 5.6a3 3 0 0 1 6 0v12.2a6 6 0 1 1-6 0Z"/><path d="M16 11v10"/><circle cx="16" cy="22.6" r="2.2" fill="currentColor" stroke="none"/><path d="M19.5 9.5h2M19.5 13h2M19.5 16.5h2" stroke-width="1.5"/>');
    const wIcon=ico('<path d="M4 12.5h15.5a3.6 3.6 0 1 0-3.4-4.8"/><path d="M4 17h21a3.6 3.6 0 1 1-3.4 4.8"/><path d="M4 21.5h11"/>');
    const rIcon=ico(rainIcon);
    const outdoorVal=outdoor==='—'?SH_DOTS:`${this.safe(outdoor)} <em>°C</em>`;
    const windVal=wind==='—'?SH_DOTS:this.safe(wind);
    const rainVal=rain==='—'?SH_DOTS:this.safe(rain);
    const colVars=`--left-x:${N('left_x')};--left-y:${N('left_y')};--left-s:${SH_CLAMP(N('left_s'),.25,4,1)};--lb-w:${cl('lb_width',10,48)};--lb-hh:${cl('lb_height',20,100)};--lb-sp:${cl('lb_spacing',0,8)};--lb-r:${cl('lb_radius',0,6)}`;
    return `<div class="lb-col${extra?' '+extra:''}" style="${colVars}">`
      +block('heat',c.heat_visible!==false,heat)
      +block('outdoor',outdoorVisible,metric('outdoor',tIcon,'outdoor',outdoorVal))
      +block('wind',windVisible,metric('wind',wIcon,'wind',windVal))
      +block('rain',rainVisible,metric('rain',rIcon,'rain',rainVal))
      +block('status',c.status_visible!==false,outageStatus)
      +`</div>`;
  }
  /* 0.10.0: block shapes are measured only when the geometry can have changed (first draw, resize, layout settings,
     a block shown or hidden), not on every temperature update: measuring forces the browser to lay out the page. */
  _scheduleLeftLayout(force){if(typeof requestAnimationFrame!=='function'||this._lbFrame)return;if(!force&&this._layoutSig!==undefined&&this._layoutSig===this._layoutDone)return;this._lbFrame=requestAnimationFrame(()=>{this._lbFrame=null;this._layoutDone=this._layoutSig;try{this._layoutLeft();}catch(err){console.warn('Smart Heating card: left layout',err);}try{this._layoutRight();}catch(err){console.warn('Smart Heating card: right layout',err);}});}
  /* Shapes every left block: rounded left corners, right edge = arc concentric with the dial bezel plus a gap. */
  _layoutLeft(){
    const root=this.shadowRoot;if(!root||this._mobile)return;
    const col=root.querySelector('.lb-col');const bez=root.querySelector('.dial.rd .rd-bezel')||root.querySelector('.dial');const dev=root.querySelector('.device');
    if(!col||!bez||!dev)return;
    const br=bez.getBoundingClientRect(),dr=dev.getBoundingClientRect();if(!br.width||!dr.width)return;
    const unit=dr.width/100,free=getComputedStyle(col).position!=='absolute';
    const R=br.width/2+this._lbNum('lb_gap')*unit,cx=br.left+br.width/2,cy=br.top+br.height/2,rad=SH_CLAMP(this._lbNum('lb_radius'),0,6,1.8)*unit;
    const paths=this._lbPaths||(this._lbPaths={});
    col.querySelectorAll('.lb[data-lb]').forEach(el=>{
      const key=el.dataset.lb,w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;
      const r=el.getBoundingClientRect(),k=(r.width/w)||1,lx=(cx-r.left)/k,ly=(cy-r.top)/k,lR=R/k;
      const f=y=>{if(free)return w;const dy=y-ly;if(Math.abs(dy)>=lR)return w;return Math.max(w*.4,Math.min(w,lx-Math.sqrt(lR*lR-dy*dy)));};
      const q=Math.max(0,Math.min(rad/k,h/2,w/4)),P=v=>Math.round(v*10)/10,K=.448;
      const tx=f(0),bx=f(h);
      let d=`M${P(q)} 0H${P(tx-q)}C${P(tx-K*q)} 0 ${P(f(K*q))} ${P(K*q)} ${P(f(q))} ${P(q)}`;
      for(let y=q+2;y<h-q;y+=2)d+=`L${P(f(y))} ${P(y)}`;
      d+=`L${P(f(h-q))} ${P(h-q)}C${P(f(h-K*q))} ${P(h-K*q)} ${P(bx-K*q)} ${P(h)} ${P(bx-q)} ${P(h)}H${P(q)}A${P(q)} ${P(q)} 0 0 1 0 ${P(h-q)}V${P(q)}A${P(q)} ${P(q)} 0 0 1 ${P(q)} 0Z`;
      paths[key]=d;
      let minX=w;for(let y=0;y<=h;y+=Math.max(1,h/24))minX=Math.min(minX,f(y));const cut=P(Math.max(0,w-minX))+'px';
      const meta=this._lbMeta||(this._lbMeta={});meta['l'+key]=';--lb-cut:'+cut;if(el.style.getPropertyValue('--lb-cut')!==cut)el.style.setProperty('--lb-cut',cut);
      const glass=el.querySelector('.lb-glass');if(glass&&glass.style.clipPath!==`path("${d}")`)glass.style.clipPath=`path('${d}')`;
      el.querySelectorAll('.lb-edge .lb-p').forEach(p=>{if(p.getAttribute('d')!==d)p.setAttribute('d',d);});if(!el.classList.contains('lb-shaped'))el.classList.add('lb-shaped');this._dirtyParts();
    });
  }
  _renderClimateDial(view) {
    const {showFlame,enabled,heating,flameDim,powerLine,room,roomInt,roomDec,targetInt,targetDec,currentTempStep}=view;
    return `<div class="center group-climate"><div class="dial rd ${enabled?'rd-on':'rd-off'}${this.config.dial_effects===true?' rd-fx':''} ${showFlame&&enabled?'is-heating':''}"><div class="rd-bezel" aria-hidden="true"><i class="rd-metal"></i><i class="rd-arc"><b class="rd-arc-fill"></b><b class="rd-arc-edge"></b></i><i class="rd-groove"></i><i class="rd-face"></i></div>${this.config.dial_fx===false?'':`<div class="dial-fx ${heating?'fx-heat':enabled?'fx-idle':'fx-off'}${showFlame?' has-flame':''}" aria-hidden="true"><div class="fx-aurora"></div><div class="fx-glow"></div><div class="fx-ring"></div><div class="fx-sweep"></div><div class="fx-parts">${[12,27,41,55,68,80,34,62,20,74].map((l,i)=>`<i style="left:${l}%;--d:${(i*0.83)%7}s;--t:${5.5+(i*1.37)%4}s;--sz:${2+(i%3)}px;--dx:${(i%2?1:-1)*(4+i%5*3)}px"></i>`).join('')}</div></div>`}<div class="flame-effect fl-${this.config.flame_style==='gas'?'gas':'fire'} ${showFlame?'is-active':''} ${flameDim?'is-dim':''}" aria-hidden="true"><div class="flame-layer"><div class="fl-glow"></div><div class="fl-bed"></div><i class="fl-t fl-a" style="--x:50%;--w:1.0;--h:1.0;--d:0.0s;--t:1.05s"></i><i class="fl-t fl-b" style="--x:39%;--w:0.82;--h:0.78;--d:-0.37s;--t:0.93s"></i><i class="fl-t fl-a" style="--x:61%;--w:0.84;--h:0.82;--d:-0.71s;--t:1.17s"></i><i class="fl-t fl-b" style="--x:29%;--w:0.62;--h:0.55;--d:-0.23s;--t:0.81s"></i><i class="fl-t fl-a" style="--x:71%;--w:0.64;--h:0.6;--d:-0.52s;--t:0.99s"></i><i class="fl-t fl-a" style="--x:20%;--w:0.46;--h:0.36;--d:-0.9s;--t:0.74s"></i><i class="fl-t fl-b" style="--x:80%;--w:0.46;--h:0.38;--d:-0.13s;--t:0.88s"></i><i class="fl-w" style="--x:46%;--d:0s;--t:1.6s"></i><i class="fl-w" style="--x:56%;--d:-0.55s;--t:1.9s"></i><i class="fl-w" style="--x:35%;--d:-1.1s;--t:1.45s"></i><i class="fl-w" style="--x:65%;--d:-0.3s;--t:1.7s"></i><i class="fl-w" style="--x:50%;--d:-1.35s;--t:2.1s"></i><i class="fl-w" style="--x:27%;--d:-0.8s;--t:1.55s"></i><div class="fl-jets"></div></div></div>${powerLine}<div class="dial-content"><div class="temp" style="position:relative">${(room==='—'||room===null||room===undefined||room===''||room==='unavailable'||room==='unknown'||room==='None')?SH_DOTS:`<span class="temp-int" style="display:${this.config.room_int_visible!==false?'':'none'}">${this.safe(roomInt)}</span><span class="temp-dec" style="display:${this.config.room_dec_visible!==false?'':'none'}">${roomDec?'.'+this.safe(roomDec):''}</span><sup class="temp-unit" style="display:${this.config.room_unit_visible!==false?'':'none'}">°C</sup>`}</div><div class="target"><strong><span class="target-int">${this.safe(targetInt)}</span><span class="target-dec" style="display:${this.config.target_dec_visible!==false?'':'none'}">${targetDec?'.'+this.safe(targetDec):''}</span><span class="target-unit" style="display:${(this.config.target_unit_visible??SH_DEFAULTS.target_unit_visible)!==false?'':'none'}">°C</span></strong></div></div><div class="adjust"><button data-delta="-${currentTempStep}" aria-label="−"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"/></svg></button><button data-delta="${currentTempStep}" aria-label="+"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg></button></div></div></div>`;
  }
  /* D5: the humidity and scheme now live in the right column (_renderRightColumn); the empty rail keeps the grid columns. */
  _renderConnectionRail(view) {
    return `<div class="side rb-placeholder" aria-hidden="true"></div>`;
  }
  _rbTime(locale,now){return now.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'});}
  _rbDate(locale,now){const t=now.toLocaleDateString(locale,{weekday:'short',day:'numeric',month:'long',year:'numeric'});return t.charAt(0).toUpperCase()+t.slice(1);}
  /* D5: four glass blocks on the right. Their left edge is a concentric arc around the dial (see _layoutRight). */
  _renderRightColumn(view,keys,extra) {
    const {signalInfo,humidityVisible,humidity,isLabelOn,getLabel,tr,hasAnyContact,hasContact1,hasContact2,contact1On,contact2On,alert1,alert2}=view;
    const c=this.config||{},N=k=>this._lbNum(k),cl=(k,lo,hi)=>SH_CLAMP(N(k),lo,hi,SH_DEFAULTS[k]);
    const paths=this._rbPaths||{};
    const lang=this._language(),locale=SH_DICT[lang]?.locale||'uk-UA',now=new Date();
    const block=(key,visible,inner,pre)=>{const d=paths[key];const px=pre||'rb_'+key;const pv=`--lb-h:${cl('rb_'+key+'_h',20,400)};--lb-x:${N(px+'_x')};--lb-y:${N(px+'_y')};--lb-s:${SH_CLAMP(N(px+'_s'),.25,4,1)};--lb-ts:${SH_CLAMP(N('rb_'+key+'_ts'),.3,3,1)};--lb-vs:${SH_CLAMP(N('rb_'+key+'_vs'),.3,3,1)}`;
      if(keys&&!keys.includes(key))return '';const meta=(this._lbMeta||{})['r'+key]||'';
      return `<div class="lb rb rb-${key}${d?' lb-shaped':''}" data-rb="${key}" style="${pv}${meta}${visible?'':';display:none'}"><div class="lb-glass"${d?` style="clip-path:path('${d}')"`:''}></div><svg class="lb-edge" aria-hidden="true"><defs><linearGradient id="rbs-${key}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" class="lb-s0"/><stop offset="1" class="lb-s1"/></linearGradient><filter id="rbb-${key}" x="-.15" y="-.3" width="1.3" height="1.6"><feGaussianBlur stdDeviation="6"/></filter><mask id="rbm-${key}" maskUnits="userSpaceOnUse" x="-60" y="-60" width="900" height="600"><rect x="-60" y="-60" width="900" height="600" fill="#fff"/><path class="lb-p" d="${d||''}" fill="#000"/></mask></defs><path class="lb-p lb-sh" d="${d||''}" filter="url(#rbb-${key})" mask="url(#rbm-${key})" transform="translate(0 5)"/><path class="lb-p lb-line" d="${d||''}" stroke="url(#rbs-${key})"/></svg><div class="lb-in">${inner}</div></div>`;};
    const bars=[1,2,3,4].map(n=>`<i class="${signalInfo.bars>=n?'on':''}" style="${signalInfo.bars>=n?`--sig:${signalInfo.color}`:''}"></i>`).join('');
    const clock=`<div class="rb-clock-row"><strong class="rb-time">${this.safe(this._rbTime(locale,now))}</strong><span class="rb-signal" title="${this.safe(signalInfo.title||'')}" style="${c.rb_signal_visible===false?'display:none':''}">${bars}</span></div><span class="rb-date" style="${c.rb_date_visible===false?'display:none':''}">${this.safe(this._rbDate(locale,now))}</span>`;
    const hs=String(humidity),hInt=hs.split('.')[0],hDec=hs.includes('.')?'.'+hs.split('.')[1]:'';
    const drop=`<svg class="rb-drop" viewBox="0 0 34 48" aria-hidden="true"><defs><linearGradient id="rb-drop-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffc23a"/><stop offset=".55" stop-color="#ffa21c"/><stop offset="1" stop-color="#ff8a00"/></linearGradient></defs><path d="M17 3.2C14.8 7 4 20.6 4 31.2a13 13 0 0 0 26 0C30 20.6 19.2 7 17 3.2Z" fill="none" stroke="url(#rb-drop-g)" stroke-width="3.4" stroke-linejoin="round"/></svg>`;
    const hum=`<div class="rb-well">${drop}</div><div class="rb-htxt element-humidity"><label style="${isLabelOn('humidity')?'':'visibility:hidden'}">${this.safe(getLabel('humidity',tr('humidity')))}</label><strong class="humidity-value">${humidity==='—'?SH_DOTS:`<span class="humidity-int">${this.safe(hInt)}</span><span class="humidity-dec">${this.safe(hDec)}</span><em class="humidity-unit">%</em>`}</strong></div>`;
    const icon1=`<svg class="rb-cico" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.4 14.1V4.9a2.7 2.7 0 0 1 5.4 0v9.2a4.8 4.8 0 1 1-5.4 0Z" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M10.1 8.4v8" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><circle cx="10.1" cy="18" r="2.1" fill="currentColor"/><path d="M15.4 6.1a3.4 3.4 0 0 1 0 6.8" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.4 8a1.5 1.5 0 0 1 0 3Z" fill="currentColor"/>${[-90,-45,0,45,90].map(r=>`<rect x="14.65" y="3.75" width="1.5" height="1.9" rx=".3" fill="currentColor" transform="rotate(${r+90} 15.4 9.5)"/>`).join('')}</svg>`;
    const icon2=`<svg class="rb-cico" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.6" r="7.3" fill="none" stroke="currentColor" stroke-width="1.9"/><path d="M9.5 2.6h5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/><path d="M12 2.8v3.4" stroke="currentColor" stroke-width="1.9"/><path d="M18.1 6.4l1.3-1.3" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/><path d="M12 9.4v4.4h3.4" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="12" cy="13.8" r="1.2" fill="currentColor"/></svg>`;
    const contact=(n,has,on,alert,icon)=>has?`<div class="rb-contact scheme-card ${on?'active':''}" data-scheme-toggle="${n}" role="button" tabindex="0"><span class="rb-ring">${icon}${alert?`<button class="scheme-alert-btn rb-alert" data-alert-contact="${n}" title="${this.safe(tr('alert_hint'))}">!</button>`:''}</span><span class="rb-clabel scheme-label" style="${isLabelOn('contact'+n)?'':'visibility:hidden'}">${getLabel('contact'+n,tr('contact'+n))}</span></div>`:'';
    const scheme=`<div class="rb-scheme-title scheme-title" style="${isLabelOn('scheme')?'':'visibility:hidden'}">${this.safe(getLabel('scheme',tr('scheme')))}</div><div class="rb-contacts${hasContact1&&hasContact2?'':' rb-single'}">${contact(1,hasContact1,contact1On,alert1,icon1)}${contact(2,hasContact2,contact2On,alert2,icon2)}</div>`;
    const colVars=`--right-x:${N('right_x')};--right-y:${N('right_y')};--right-s:${SH_CLAMP(N('right_s'),.25,4,1)};--rb-w:${cl('rb_width',10,48)};--rb-hh:${cl('rb_height',20,100)};--rb-sp:${cl('rb_spacing',0,8)};--lb-r:${cl('rb_radius',0,6)}`;
    return `<div class="rb-col${extra?' '+extra:''}" style="${colVars}">`
      +block('clock',c.clock_visible!==false,clock)
      +block('humidity',humidityVisible,hum,'humidity')
      +block('scheme',c.scheme_visible!==false&&hasAnyContact,scheme,'scheme')
      +block('extra',c.extra_visible===true,'<div class="rb-extra-in"></div>')
      +`</div>`;
  }
  /* Shapes every right block: rounded right corners, left edge = arc concentric with the dial bezel plus a gap. */
  _layoutRight(){
    const root=this.shadowRoot;if(!root||this._mobile)return;
    const col=root.querySelector('.rb-col');const bez=root.querySelector('.dial.rd .rd-bezel')||root.querySelector('.dial');const dev=root.querySelector('.device');
    if(!col||!bez||!dev)return;
    const br=bez.getBoundingClientRect(),dr=dev.getBoundingClientRect();if(!br.width||!dr.width)return;
    const unit=dr.width/100,free=getComputedStyle(col).position!=='absolute';
    const R=br.width/2+this._lbNum('rb_gap')*unit,cx=br.left+br.width/2,cy=br.top+br.height/2,rad=SH_CLAMP(this._lbNum('rb_radius'),0,6,1.8)*unit;
    const paths=this._rbPaths||(this._rbPaths={});
    col.querySelectorAll('.lb[data-rb]').forEach(el=>{
      const key=el.dataset.rb,w=el.offsetWidth,h=el.offsetHeight;if(!w||!h)return;
      const r=el.getBoundingClientRect(),k=(r.width/w)||1,lx=(cx-r.left)/k,ly=(cy-r.top)/k,lR=R/k;
      const f=y=>{if(free)return 0;const dy=y-ly;if(Math.abs(dy)>=lR)return 0;return Math.min(w*.6,Math.max(0,lx+Math.sqrt(lR*lR-dy*dy)));};
      const q=Math.max(0,Math.min(rad/k,h/2,w/4)),P=v=>Math.round(v*10)/10,K=.448;
      const tx=f(0),bx=f(h);
      let d=`M${P(tx+q)} 0H${P(w-q)}A${P(q)} ${P(q)} 0 0 1 ${P(w)} ${P(q)}V${P(h-q)}A${P(q)} ${P(q)} 0 0 1 ${P(w-q)} ${P(h)}H${P(bx+q)}C${P(bx+K*q)} ${P(h)} ${P(f(h-K*q))} ${P(h-K*q)} ${P(f(h-q))} ${P(h-q)}`;
      for(let y=h-q-2;y>q;y-=2)d+=`L${P(f(y))} ${P(y)}`;
      d+=`L${P(f(q))} ${P(q)}C${P(f(K*q))} ${P(K*q)} ${P(tx+K*q)} 0 ${P(tx+q)} 0Z`;
      paths[key]=d;
      const inset=P(f(h/2))+'px';let maxX=0;for(let y=0;y<=h;y+=Math.max(1,h/24))maxX=Math.max(maxX,f(y));const cut=P(maxX)+'px';
      const meta=this._lbMeta||(this._lbMeta={});meta['r'+key]=';--rb-inset:'+inset+';--rb-cut:'+cut;if(el.style.getPropertyValue('--rb-inset')!==inset)el.style.setProperty('--rb-inset',inset);if(el.style.getPropertyValue('--rb-cut')!==cut)el.style.setProperty('--rb-cut',cut);
      const glass=el.querySelector('.lb-glass');if(glass&&glass.style.clipPath!==`path("${d}")`)glass.style.clipPath=`path('${d}')`;
      el.querySelectorAll('.lb-edge .lb-p').forEach(p=>{if(p.getAttribute('d')!==d)p.setAttribute('d',d);});if(!el.classList.contains('lb-shaped'))el.classList.add('lb-shaped');this._dirtyParts();
    });
  }
  _renderBottomRail(view) {
    const {enabled,activeProgId,ecoTimerActive,outageOn,relayMismatch,tr}=view;
    return `<nav class="control-panel group-panel"><div class="control power ${enabled?'active':''}" data-power role="button" tabindex="0" aria-label="Power"><span class="button"><svg viewBox="0 0 24 24"><path d="M12 3v8m-5.7-5A9 9 0 1 0 17.7 6"/></svg></span></div><div class="control program ${activeProgId || ecoTimerActive ? 'active' : ''}" data-program-btn role="button" tabindex="0" aria-label="Schedule"><span class="button"><svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01M16 18h.01"/></svg>${activeProgId || ecoTimerActive ? `<span class="badge" style="position:absolute;bottom:-3px;right:-3px;background:var(--orange);color:#0a1014;font-size:9px;font-weight:800;padding:1px 4px;border-radius:6px;line-height:1;border:1px solid #000">${ecoTimerActive ? 'ECO' : activeProgId}</span>` : ''}</span></div><div class="control fire ${outageOn ? 'active' : ''}" data-outage-btn role="button" tabindex="0" aria-label="Heating"><span class="button"><svg viewBox="0 0 24 24"><path d="M12 21c4 0 6.2-2.7 6.2-6.2 0-3.8-2.9-5.2-4.2-8.8-1.7 1.5-2.2 3-2 4.7-2.5-1.3-3.1-3.2-3-5.7C6.7 7.8 5.8 10.1 5.8 13.5 5.8 18.1 8.4 21 12 21Z"/><path class="in" d="M12 19c1.9 0 3-1.3 3-3 0-1.9-1.4-2.7-2.1-4.3-.8.7-1.1 1.4-1 2.2-1.2-.6-1.5-1.5-1.5-2.7-1 1-1.4 2.1-1.4 3.7 0 2.2 1.3 4.1 3 4.1Z"/></svg></span></div><div class="control stats-btn ${this._statsOpen ? 'active' : ''}" data-stats-btn role="button" tabindex="0" aria-label="Statistics"><span class="button"><svg viewBox="0 0 24 24"><path d="M4 19v-5m5 5V9m5 10V5m5 14v-8"/></svg></span></div><div class="control settings" role="button" tabindex="0" aria-label="Settings"><span class="button"><svg viewBox="0 0 24 24"><path fill-rule="evenodd" d="M12 5a7 7 0 1 0 0 14a7 7 0 1 0 0-14Z M12 9a3 3 0 1 1 0 6a3 3 0 1 1 0-6Z"/><rect x="10.3" y="1.9" width="3.4" height="4.8" rx="1" transform="rotate(0 12 12)"/><rect x="10.3" y="1.9" width="3.4" height="4.8" rx="1" transform="rotate(45 12 12)"/><rect x="10.3" y="1.9" width="3.4" height="4.8" rx="1" transform="rotate(90 12 12)"/><rect x="10.3" y="1.9" width="3.4" height="4.8" rx="1" transform="rotate(135 12 12)"/><rect x="10.3" y="1.9" width="3.4" height="4.8" rx="1" transform="rotate(180 12 12)"/><rect x="10.3" y="1.9" width="3.4" height="4.8" rx="1" transform="rotate(225 12 12)"/><rect x="10.3" y="1.9" width="3.4" height="4.8" rx="1" transform="rotate(270 12 12)"/><rect x="10.3" y="1.9" width="3.4" height="4.8" rx="1" transform="rotate(315 12 12)"/></svg></span></div>${relayMismatch ? `<div class="relay-warning" style="position:absolute;bottom:75px;left:10px;right:10px;background:#ef444422;border:1px solid #ef4444;border-radius:8px;padding:6px 10px;font-size:11px;color:#fca5a5;display:flex;align-items:center;gap:6px;z-index:20;backdrop-filter:blur(4px)">⚠️ <b>${tr('relay_warning')}</b></div>` : ''}</nav>`;
  }
  /* Background image and dimming for a theme (also used by the in-place theme toggle, so dark always gets the dark scene). */
  _bgScene(theme){const c=this.config||{};return {img:SH_SAFE_BG_URL(c.bg_image)||SH_DEFAULT_BG(theme),dim:SH_CLAMP(c.bg_dim,0,80,SH_DEFAULTS.bg_dim)/100};}
  _renderBackground(themeClass) {
    const c=this.config||{};
    const theme=themeClass==='sh-theme-light'?'light':'dark';
    const {img,dim}=this._bgScene(theme);
    const blur=SH_CLAMP(c.bg_blur,0,40,SH_DEFAULTS.bg_blur);
    return `<div class="sh-bg" aria-hidden="true" style="--bgimg:url(${img});--bgblur:${blur}px;--bgdim:${dim}"><div class="sh-bg-img"></div><div class="sh-bg-tint"></div></div>`;
  }
  _renderShell(view,cardStyle) {
    const {enabled,themeClass,outageStatus}=view;
    const P=(k,h)=>this._part(k,h);this._partsNext={};
    if(this._mobile)return `<ha-card class="${enabled?'is-enabled':'is-disabled'} ${themeClass} sh-mobile" style="${cardStyle}">${P('bg',this._renderBackground(themeClass))}<div class="device shm"><div class="shm-row shm-top">${P('mlt',this._renderLeftColumn(view,['heat'],'shm-c'))}${P('mrt',this._renderRightColumn(view,['clock'],'shm-c'))}</div><div class="shm-dial">${this._renderProgramPill(view)}${P('dial',this._renderClimateDial(view))}</div><div class="shm-row shm-cols">${P('mlc',this._renderLeftColumn(view,['outdoor','wind','rain','status'],'shm-c'))}${P('mrc',this._renderRightColumn(view,['humidity','scheme','extra'],'shm-c'))}</div>${P('rail',this._renderBottomRail(view))}</div></ha-card>`;
    return `<ha-card class="${enabled?'is-enabled':'is-disabled'} ${themeClass}" style="${cardStyle}">${P('bg',this._renderBackground(themeClass))}<div class="device"><section class="screen">${this._renderHeader(view)}<div class="screen-grid">${this._renderWeatherRail(view)}${P('dial',this._renderClimateDial(view))}${this._renderConnectionRail(view)}</div></section>${P('lcol',this._renderLeftColumn(view))}${P('rcol',this._renderRightColumn(view))}${P('rail',this._renderBottomRail(view))}</div></ha-card>`;
  }
  _render(){
    if(!this.shadowRoot||!this._hass||!this.config?.entity)return;
    const isDocHidden=typeof document!=='undefined'&&document.hidden;
    if((isDocHidden||this._isLowVisibility)&&this._hasRenderedOnce){this._pendingRender=true;return;}
    if(this._activeSliderDragging){this._renderSkipped=true;return;}
    const _prevTabs=this.shadowRoot.querySelector('.tabs');
    const _prevModal=this.shadowRoot.querySelector('.modal');
    if(_prevTabs)this._savedTabsScroll=_prevTabs.scrollTop;
    if(_prevModal)this._savedModalScroll=_prevModal.scrollTop;
    const storedTheme=SH_READ_STORE(SH_THEME_KEY);
    const resolvedTheme=storedTheme==='dark'||storedTheme==='light'?storedTheme:(this.config?.theme==='light'?'light':'dark');
    const themeClass=resolvedTheme==='dark'?'sh-theme-dark':'sh-theme-light';
    const designTokenVars=this._themeTokenVars(resolvedTheme);
    const c=this.state(this.config.entity),a=c?.attributes||{};
    const room=a.current_temperature??'—',target=a.temperature??'—';const humidityRaw=this.attr('humidity',a.humidity??'—');const humidityNum=Number(humidityRaw);const humidity=Number.isFinite(humidityNum)?String(Math.round(humidityNum)):humidityRaw;const humidityVisible=this.config.humidity_visible!==false;const roomStr=String(room),[roomInt,roomDec]=roomStr.split('.');
    const shownTarget=this._pendingBase(Number(target))??target;const oneDecimal=(v)=>{const n=Number(v);return Number.isFinite(n)?n.toFixed(1):v};const targetStr=String(oneDecimal(shownTarget)),[targetInt,targetDec]=targetStr.split('.');const screenRatio=SH_CLAMP(this.config.screen_aspect_ratio,1.2,2.5,SH_DEFAULTS.screen_aspect_ratio),cardRatio=screenRatio;
    const cardRadius=SH_CLAMP(this.config.card_radius,0,100,SH_DEFAULTS.card_radius),rowOffset=SH_CLAMP(this.config.row_offset_y,-100,140,SH_DEFAULTS.row_offset_y),roomLetterSpacing=SH_CLAMP(this.config.room_letter_spacing,-12,8,SH_DEFAULTS.room_letter_spacing),roomDecimalSize=SH_CLAMP(this.config.room_decimal_size,.25,2.5,SH_DEFAULTS.room_decimal_size),roomUnitSize=SH_CLAMP(this.config.room_unit_size,.25,2.5,SH_DEFAULTS.room_unit_size),targetLetterSpacing=SH_CLAMP(this.config.target_letter_spacing,-12,8,SH_DEFAULTS.target_letter_spacing),targetDecimalSize=SH_CLAMP(this.config.target_decimal_size,.25,2.5,SH_DEFAULTS.target_decimal_size),targetUnitSize=SH_CLAMP(this.config.target_unit_size,.25,2.5,SH_DEFAULTS.target_unit_size),targetUnitGap=SH_CLAMP(this.config.target_unit_gap,0,40,SH_DEFAULTS.target_unit_gap),adjustIconSize=SH_CLAMP(this.config.adjust_icon_size,12,100,SH_DEFAULTS.adjust_icon_size),adjustGap=SH_CLAMP(this.config.adjust_gap,18,180,SH_DEFAULTS.adjust_gap),buttonSize=SH_CLAMP(this.config.adjust_button_size,48,86,SH_DEFAULTS.adjust_button_size),frameWidth=SH_CLAMP(this.config.frame_width,0,8,SH_DEFAULTS.frame_width);
    const n=(key,fallback=0)=>{
      const cands=[key,key.replaceAll('-','_'),key.replaceAll('_','-')];
      for(const k of cands){if(this.config&&Number.isFinite(Number(this.config[k])))return Number(this.config[k]);}
      for(const k of cands){if(Object.prototype.hasOwnProperty.call(SH_DEFAULTS,k))return SH_DEFAULTS[k];}
      return fallback;
    };const g=(id)=>{const key=id.replaceAll('-','_');return `--${id}-x:${n(key+'_x')};--${id}-y:${n(key+'_y')};--${id}-s:${SH_CLAMP(n(key+'_s',1),.25,4,1)};`};const groupVars=SH_GROUPS.map(g).join('');const itemVars=SH_ITEMS.map(g).join('');
    const tab=this._menuTab||'';
    const lang=this._language(),locale=SH_DICT[lang]?.locale||'uk-UA';
    const tr=(key)=>SH_DICT[lang]?.[key]??SH_DICT.uk[key];
    const customLabels=this.config?.custom_labels||SH_GET_STORE_JSON('smart_heating_labels');
    const labelsVisible=this.config?.labels_visible||SH_GET_STORE_JSON('smart_heating_labels_visible');
    const getLabel=(key,defaultText)=>{
      const custom=customLabels[key];
      return (custom!==undefined&&custom!==null&&String(custom).trim()!=='')?String(custom).trim():defaultText;
    };
    const isLabelOn=(key)=>labelsVisible[key]!==false;
    const currentHOn=this._menuCur('hyst_on');
    const currentHOff=this._menuCur('hyst_off');
    const currentTempStep=this._menuCur('temp_step');
    const shNum=(v)=>{const num=Number(v);return Number.isFinite(num)?String(Math.round(num*10)/10):v};
    const weatherValues=this._weatherValues();
    const sensorOutdoor=this.attr('outdoor_temperature',a.outdoor_temperature??'—');
    const outdoor=shNum(sensorOutdoor!=='—'?sensorOutdoor:weatherValues.temperature);
    const sensorWind=this.attr('wind',a.wind??'—');
    const windFromSensor=sensorWind!=='—';
    const windValue=windFromSensor?sensorWind:weatherValues.wind;
    const windUnit=(windFromSensor?this._unitOf('wind'):weatherValues.windUnit)||tr('wind_unit');const windNum=Number(windValue);
    const wind=Number.isFinite(windNum)?`${windNum.toFixed(1)} ${windUnit}`:windValue;
    const sensorPrecip=this.attr('precipitation',a.precipitation??'—');
    const rawWeather=sensorPrecip!=='—'?sensorPrecip:(a.weather_condition||a.weather||weatherValues.state);
    const rain=SH_WEATHER_TEXT(rawWeather,tr);
    const rainIcon=SH_RAIN_ICON(rawWeather);const outdoorVisible=this.config.outdoor_visible!==false,windVisible=this.config.wind_visible!==false,rainVisible=this.config.rain_visible!==false;
    
    const progs = this._getPrograms();
    const activeProgId = this._getActiveProgram();
    const activeProg = progs[activeProgId] || null;
    const ecoUntil = (a.eco_timer_until !== undefined && a.eco_timer_until !== null && Number(a.eco_timer_until) > 0)
      ? Number(a.eco_timer_until) * 1000
      : this._getEcoTimerUntil();
    const nowEpoch = Date.now();
    const ecoTimerActive = ecoUntil > nowEpoch;
    const ecoRemainingMin = ecoTimerActive ? Math.ceil((ecoUntil - nowEpoch) / 60000) : 0;
    const curHour = new Date().getHours();
    const currentSlotIsEco = ecoTimerActive || (activeProg ? (activeProg.hours[curHour] === 0) : false);
    const ecoTemp = this._menuCur('eco');
    const relayTimeoutVal = this._menuCur('relay_timeout');
    const currentMinTarget = this._menuCur('min_target'),
      currentMaxTarget = this._menuCur('max_target');
    const relayMismatch = Boolean(a.relay_mismatch);
    const localAlert=(n)=>this._localAlert(n,a);
    const alert1 = localAlert(1);
    const alert2 = localAlert(2);
    const signalInfo = this._getSignalInfo(c, a);

    const enabled=c?.state!=='off'&&c?.state!=='unavailable';const effectEnabled=this.config.effect_enabled!==false;
    const hasContact1 = Boolean(a.switch_1 || this.config.switch_1);
    const hasContact2 = Boolean(a.switch_2 || this.config.switch_2);
    const hasAnyContact = hasContact1 || hasContact2;
    const contact1On = this._contactOn(1,a);
    const contact2On = this._contactOn(2,a);
    /* Prefer the integration's own `heating` flag, then hvac_action, then the raw mode. */
    const s1EntityId=a.switch_1||this.config?.switch_1;const s1Entity=s1EntityId?this.state(s1EntityId):null;let contact1Closed=false;if(s1EntityId){if(s1Entity&&s1Entity.state!=='unavailable'&&s1Entity.state!=='unknown'){contact1Closed=(s1Entity.state==='on');}else if(!s1Entity&&a.contact_1_alert_code!=='unavailable'&&a.contact_1_state!==undefined){contact1Closed=Boolean(a.contact_1_state);}else{contact1Closed=false;}}else if(a.contact_1_state!==undefined){contact1Closed=Boolean(a.contact_1_state);}else if(a.heating!==undefined){contact1Closed=Boolean(a.heating);}else{contact1Closed=Boolean(a.hvac_action==='heating'||c?.state==='heat');}const showFlame=Boolean(contact1On&&contact1Closed&&effectEnabled);const flameDim=showFlame&&!enabled;const heating=enabled&&contact1Closed;
    /* Stage 5: grid / inverter icon next to the title (only with a template) and the schedule line above the room temperature. */
    const powerErr=a.power_template_error;let powerIcon='';
    if(a.inverter_template){const inv=a.power_mode==='inverter';const pc=inv?'#facc15':'#22c55e';const tip=[tr(inv?'power_inverter':'power_grid'),powerErr?tr('power_tpl_error')+': '+powerErr:''].filter(Boolean).join(' · ');
      const svg=inv?'<rect x="2.5" y="4" width="19" height="15" rx="2.6"/><rect x="5" y="6.6" width="8.4" height="5.4" rx="1" stroke-width="1.2"/><path d="M6.1 9.4c.7-1.9 1.4-1.9 2.1 0s1.4 1.9 2.1 0 1.4-1.9 2 0" stroke-width="1.1"/><path d="M15.6 7.2h3.4M15.6 9.3h3.4M15.6 11.4h3.4" stroke-width="1.1"/><circle class="pw-led" cx="6.4" cy="15.6" r="1" fill="currentColor" stroke="none"/><path d="M17.9 13.6l-2 3h1.9l-1 2.3" stroke-width="1.2"/><path d="M5.5 19v1.8M18.5 19v1.8"/>':'<path d="M12 2.4 10.4 6.6 8.2 21.6M12 2.4l1.6 4.2 2.2 15"/><path d="M4.4 6.6h15.2M6 11h12" stroke-width="1.5"/><path d="M10.4 6.6 13.4 11M13.6 6.6 10.6 11M10.1 11l4.4 5.3M13.9 11l-4.4 5.3M9.3 16.3h5.4M9.5 16.3l5.6 5.3M14.5 16.3l-5.6 5.3" stroke-width="1"/><path d="M4.8 6.6v1.9M19.2 6.6v1.9M6.4 11v1.9M17.6 11v1.9" stroke-width="1.4"/><path d="M5.6 21.6h12.8"/>';
      powerIcon=`<span class="power-icon" title="${this.safe(tip)}" style="display:inline-flex;align-items:center;gap:2px;align-self:center;color:${pc};filter:drop-shadow(0 0 4px ${pc}88)"><svg class="pw-svg ${inv?'is-inv':'is-grid'}" viewBox="0 0 24 24" style="width:clamp(20px,3.8cqw,54px);height:clamp(20px,3.8cqw,54px);fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round">${svg}</svg>${powerErr?'<svg class="pw-warn" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.6 21.6 20.4H2.4Z"/><path d="M12 9.6v5"/><circle cx="12" cy="17.5" r=".95" fill="currentColor" stroke="none"/></svg>':''}</span>`;}
    const nowMs=Date.now();const futureMs=iso=>{const ms=iso?new Date(iso).getTime():NaN;return Number.isFinite(ms)&&ms>nowMs?ms:null;};const fmtPower=ms=>{const d=new Date(ms);const t=tr('power_at')+' '+d.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'});const day=x=>new Date(x.getFullYear(),x.getMonth(),x.getDate()).getTime();const diff=Math.round((day(d)-day(new Date(nowMs)))/86400000);return diff===0?t:diff===1?tr('power_tomorrow')+' '+t:d.toLocaleDateString(locale,{day:'2-digit',month:'2-digit'})+' '+t;};
    /* Only the nearest upcoming event: "power goes off at …" or "power comes back at …". */
    const offMs=a.outage_entity?futureMs(a.power_next_outage):null;const onMs=a.power_back_entity?futureMs(a.power_back_at):null;const nextOff=offMs!==null&&(onMs===null||offMs<=onMs);
    const powerTimes=nextOff?tr('power_off_at')+' '+fmtPower(offMs):onMs!==null?tr('power_on_at')+' '+fmtPower(onMs):'';
    const powerKind=nextOff?'off':'on';const powerWhen=nextOff&&offMs!==null?fmtPower(offMs):onMs!==null?fmtPower(onMs):'';
    const bulb=powerKind==='off'?'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/><path d="M4 4l16 16"/>':'<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z"/><path d="M12 6.5l-1.6 3.4h3.2L12 13.4" stroke-width="1.3"/>';
    const powerLine=powerTimes?`<div class="power-times pt-${powerKind}" style="${this.config.power_visible===false?'display:none!important':''}" title="${this.safe(powerTimes)}"><div class="pt-label"><svg viewBox="0 0 24 24" aria-hidden="true">${bulb}</svg><span>${this.safe(tr(nextOff?'power_off_short':'power_on_short'))}</span></div><div class="pt-time"><svg class="pt-clock" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.6"/><path d="M12 7.4V12l3 1.9"/></svg><span class="pt-when">${this.safe(powerWhen).split(this.safe(tr('power_at')+' ')).join(`<span class="pt-at">${this.safe(tr('power_at')+' ')}</span>`)}</span></div></div>`:'';
    /* Outage schedule / pre-heat status icons (bottom-left of the screen) and the settings window of the centre panel button. */
    const outageOn=Boolean(a.outage_entity)&&a.outage_control_enabled!==false;
    const preheatOn=outageOn&&a.preheat_enabled===true&&Number(a.preheat_lead_min)>Number(a.outage_pre_off_min);
    const themeToggleLabel=resolvedTheme==='dark'?'Switch to light theme':'Switch to dark theme';
    const themeToggleIcon=resolvedTheme==='dark'?'<path d="M12 3v2M12 19v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4"/><circle cx="12" cy="12" r="3.5"/>':'<path d="M20.5 14.7A8.5 8.5 0 0 1 9.3 3.5 8.5 8.5 0 1 0 20.5 14.7Z"/>';
    const themeToggleMarkup=`<button type="button" class="sh-theme-toggle" data-theme-toggle aria-label="${themeToggleLabel}" title="${themeToggleLabel}"><svg viewBox="0 0 24 24" aria-hidden="true">${themeToggleIcon}</svg></button>`;
    let outageStatus=`<div class="sh-status lb-status-row">`;
    if(a.outage_entity){
      const mode=a.power_mode||'normal';const ico=(on,color,run,tip,svg,kind)=>`<span class="sh-status-icon" data-status="${kind}" data-on="${on?1:0}" title="${this.safe(tip)}" style="display:inline-flex;color:${on?color:'#64748b'};opacity:${on?1:.4};${on?`filter:drop-shadow(0 0 4px ${color}88);`:''}${run?'animation:sh-status-pulse 1.6s ease-in-out infinite;':''}"><svg viewBox="0 0 24 24" style="width:clamp(14px,3.2cqw,44px);height:clamp(14px,3.2cqw,44px);fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round">${svg}</svg></span>`;
      const preOff=mode==='pre_outage';const preRun=mode==='preheat';
      const checkAt=a.power_preheat_at?new Date(a.power_preheat_at):null;const checkStr=checkAt&&Number.isFinite(checkAt.getTime())?' · '+tr('st_check_at')+' '+tr('power_at')+' '+checkAt.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'}):'';
      outageStatus+=ico(outageOn,'#f0283a',preOff,tr(preOff?'st_pre_outage':outageOn?'st_outage_on':'st_outage_off'),'<path d="M9 2.2v4.3M15 2.2v4.3"/><path d="M5.8 6.5h12.4v3.6a6.2 6.2 0 0 1-12.4 0Z"/><path d="M12 9.4c-.9 1.2-1.4 2-1.4 2.6a1.4 1.4 0 0 0 2.8 0c0-.6-.5-1.4-1.4-2.6Z" fill="currentColor" stroke-width="1"/><path d="M12 16.3v3.2"/><circle cx="12" cy="21" r="1.4"/>'+(outageOn?'':'<path d="M3 3l18 18"/>'),'outage')
        +ico(preheatOn,'#ff9418',preheatOn&&preRun,tr(preRun&&preheatOn?'st_preheat_run':preheatOn?'st_preheat_on':'st_preheat_off')+(preheatOn&&!preRun?checkStr:''),'<path d="M8.6 14.3V5.2a2.6 2.6 0 0 1 5.2 0v9.1a4.6 4.6 0 1 1-5.2 0Z"/><path d="M11.2 8.6v8.4"/><circle cx="11.2" cy="18.3" r="1.7" fill="currentColor"/><path d="M13.8 7.4h1.6M13.8 10.4h1.6" stroke-width="1.3"/><path d="M19 2.6v5.2M16.4 5.2h5.2"/>','preheat')
        ;
    }
    outageStatus+=themeToggleMarkup+'</div>';
    let outageModal='';
    if(this._outageOpen){
      const d=this._outageDraft||(this._outageDraft={outage_control_enabled:a.outage_control_enabled!==false,outage_pre_off_min:Number(a.outage_pre_off_min??10),outage_resume_min:Number(a.outage_resume_min??15),preheat_enabled:a.preheat_enabled===true,preheat_lead_min:Number(a.preheat_lead_min??20),preheat_delta:Number(a.preheat_delta??0.1)});
      const invalid=d.outage_control_enabled&&d.preheat_enabled&&!(Number(d.preheat_lead_min)>Number(d.outage_pre_off_min));
      const lbl=k=>`<div style="margin-top:5px;color:#94a3b8;font-size:11px;line-height:1.3">${tr(k)}</div>`;
      const sw=(k,key)=>{const on=Boolean(d[key]);return `<div style="margin-bottom:12px"><button type="button" data-od-toggle="${key}" role="switch" aria-checked="${on}" style="display:inline-flex;align-items:center;gap:8px;border:1px solid ${on?'var(--orange)':'#334155'};border-radius:999px;padding:4px 12px 4px 4px;background:${on?'#ff941815':'#1e293b'};color:${on?'var(--orange)':'#94a3b8'};font-size:11px;cursor:pointer"><span style="width:20px;height:20px;border-radius:50%;background:${on?'var(--orange)':'#65727c'};${on?'box-shadow:0 0 8px var(--orange)':''}"></span><b>${on?tr('st_on'):tr('st_off')}</b></button>${lbl(k)}</div>`;};
      const num=(k,key,step,digits)=>`<div style="margin-bottom:12px"><div style="display:flex;align-items:center;gap:6px"><button type="button" class="sh-step-btn" data-od-step="${key}" data-delta="-${step}" style="width:28px;height:28px;font-size:15px;padding:0;line-height:1">−</button><span data-od-val="${key}" style="font-size:16px;font-weight:700;color:#fff;min-width:56px;text-align:center">${Number(d[key]).toFixed(digits)}</span><button type="button" class="sh-step-btn" data-od-step="${key}" data-delta="${step}" style="width:28px;height:28px;font-size:15px;padding:0;line-height:1">+</button></div>${lbl(k)}</div>`;
      outageModal=`<div class="modal-backdrop outage-backdrop" style="z-index:1050;padding:12px"><section class="modal" tabindex="-1" style="max-width:440px;width:100%;max-height:92vh;overflow-y:auto;background:#0d1419;border:1px solid #2d3b45;box-shadow:0 12px 36px #000e;border-radius:14px;padding:16px 18px">
  <button class="modal-close outage-close" style="top:12px;right:14px">×</button>
  <div class="modal-title" style="display:flex;align-items:center;gap:8px;font-size:16px;color:#f1f5f9;margin-bottom:14px;padding-right:28px"><span>⚡</span><b>${tr('outage_title')}</b></div>
  ${a.outage_entity?'':`<div data-od-hint="1" style="font-size:11px;color:#facc15;background:#facc1512;border:1px solid #facc1544;border-radius:8px;padding:8px 10px;margin-bottom:12px">${tr('outage_no_entity')}</div>`}
  <div style="background:#142028;border:1px solid #233440;border-radius:10px;padding:12px 14px">
    ${sw('outage_control','outage_control_enabled')}
    ${d.outage_control_enabled?num('outage_pre_off','outage_pre_off_min',1,0)+num('outage_resume','outage_resume_min',1,0)+sw('preheat','preheat_enabled')+(d.preheat_enabled?num('preheat_lead','preheat_lead_min',1,0)+num('preheat_delta','preheat_delta',0.1,1)+(invalid?`<div data-od-error="1" style="color:#ef4444;font-size:11px;margin-bottom:8px">${tr('preheat_invalid')}</div>`:''):''):''}
  </div>
  <div style="display:flex;justify-content:flex-end;gap:8px;margin-top:14px">
    <button type="button" class="outage-cancel" style="padding:7px 16px;border-radius:8px;background:#1e293b;border:1px solid #334155;color:#cbd5e1;cursor:pointer">${tr('cancel')}</button>
    <button type="button" data-od-save="1"${invalid?' disabled':''} style="padding:7px 18px;border-radius:8px;background:var(--orange);border:none;color:#0a1014;font-weight:700;cursor:${invalid?'not-allowed':'pointer'};opacity:${invalid?.4:1}">${tr('save')}</button>
  </div>
</section></div>`;}
    const now=new Date();const date=now.toLocaleDateString(locale,{weekday:'short',day:'2-digit',month:'long',year:'numeric'}).toUpperCase(),time=now.toLocaleTimeString(locale,{hour:'2-digit',minute:'2-digit'});
    const cardStyle = `--card-ratio:${cardRatio};${designTokenVars}--screen-ratio:${screenRatio};${groupVars}${itemVars}--room-letter-spacing:${roomLetterSpacing}px;--room-decimal-size:${roomDecimalSize};--room-unit-size:${roomUnitSize};--target-letter-spacing:${targetLetterSpacing}px;--target-decimal-size:${targetDecimalSize};--target-unit-size:${targetUnitSize};--target-unit-gap:${targetUnitGap}px;--adjust-icon-size:${adjustIconSize}px;--row-offset:${rowOffset};--card-radius:${cardRadius}px;--frame-width:${frameWidth};--header-inner-y:${n('header_inner_y')};--brand-group-x:${n('brand_group_x')};--brand-group-y:${n('brand_group_y')};--date-group-x:${n('date_group_x')};--date-group-y:${n('date_group_y')};--line-y:${n('line_y')};--adjust-gap:${adjustGap}px;--adjust-gap-k:${adjustGap/SH_DEFAULTS.adjust_gap};--adjust-btn-k:${buttonSize/SH_DEFAULTS.adjust_button_size};--adjust-icon-k:${adjustIconSize/SH_DEFAULTS.adjust_icon_size};--adjust-button-size:${buttonSize}px;--panel-h:${SH_CLAMP(this.config.panel_h,-20,40,SH_DEFAULTS.panel_h)};--effect-x:${n('effect_x')};--effect-y:${n('effect_y',-2)};--effect-s:${SH_CLAMP(n('effect_s'),.25,2.5,SH_DEFAULTS.effect_s)};--effect-opacity:${SH_CLAMP(n('effect_opacity'),.1,1,SH_DEFAULTS.effect_opacity)};--panel-gap:${SH_CLAMP(n('panel_gap'),0,20,SH_DEFAULTS.panel_gap)};--panel-bgap:${SH_CLAMP(n('panel_btn_gap'),0,30,SH_DEFAULTS.panel_btn_gap)};--panel-r:${SH_CLAMP(n('panel_radius'),0,10,SH_DEFAULTS.panel_radius)};--panel-button-size:${SH_CLAMP(n('panel_button_size'),.5,2,SH_DEFAULTS.panel_button_size)};--blk-o:${Math.min(1,SH_CLAMP(n('blocks_opacity'),0,2,1))};--blk-solid:${Math.max(0,SH_CLAMP(n('blocks_opacity'),0,2,1)-1)};--pnl-o:${Math.min(1,SH_CLAMP(n('panel_opacity'),0,2,1))};--pnl-solid:${Math.max(0,SH_CLAMP(n('panel_opacity'),0,2,1)-1)};--m-top:${SH_CLAMP(n('m_dial_top'),-200,120,0)};--m-bot:${SH_CLAMP(n('m_dial_bottom'),-200,120,0)}`;
    const renderView = {powerIcon,date,time,signalInfo,tr,getLabel,isLabelOn,activeProgId,ecoTimerActive,currentSlotIsEco,ecoTemp,targetStr,outdoorVisible,outdoor,windVisible,wind,rainVisible,rain,rainIcon,showFlame,enabled,themeClass,heating,flameDim,powerLine,room,roomInt,roomDec,targetInt,targetDec,currentTempStep,humidityVisible,humidity,hasAnyContact,hasContact1,hasContact2,contact1On,contact2On,alert1,alert2,outageOn,outageStatus,relayMismatch};
    {const c=this.config;this._layoutSig=cardStyle+'|'+this._mobile+'|'+[outdoorVisible,windVisible,rainVisible,humidityVisible,hasAnyContact,c.heat_visible,c.status_visible,c.clock_visible,c.scheme_visible,c.extra_visible,c.rb_signal_visible,c.rb_date_visible].join(',');}
    if(!this._setRootHtml(`<style>
      :host{display:block;width:100%;max-width:100%;overflow:visible;color:#eef2f8;font-family:Arial,Helvetica,sans-serif;--orange:#ff9418;--silver:#d8dee6;--muted:#b7c1cf}
      :host(.sh-paused) *,:host(.sh-paused) *::before,:host(.sh-paused) *::after{animation-play-state:paused!important}
      ha-card.sh-theming,ha-card.sh-theming *,ha-card.sh-theming *::before,ha-card.sh-theming *::after{transition:none!important}
      @keyframes sh-status-pulse{0%,100%{opacity:1}50%{opacity:.45}}
      .pw-svg.is-inv .pw-led{animation:sh-status-pulse 1.6s ease-in-out infinite}
      .power-times{--pt-d:clamp(120px,29cqw,345px);position:absolute;z-index:3;left:50%;top:15%;transform:translateX(-50%);max-width:72%;display:flex;flex-direction:column;align-items:center;gap:calc(var(--pt-d) * .012);font-family:Arial,Helvetica,sans-serif;letter-spacing:0;white-space:nowrap;text-shadow:0 1px 3px #000;pointer-events:auto}
      .power-times .pt-label{display:flex;align-items:center;gap:.3em;font:600 calc(var(--pt-d) * .042)/1 Arial,Helvetica,sans-serif;letter-spacing:.06em;text-transform:uppercase;color:#93a3b5}
      .power-times .pt-label svg{width:1.35em;height:1.35em;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}
      .power-times .pt-time{max-width:100%;overflow:hidden;text-overflow:ellipsis;font:700 calc(var(--pt-d) * .058)/1 Arial,Helvetica,sans-serif;letter-spacing:.03em;padding:.2em .65em;border-radius:999px}
      .power-times.pt-off .pt-label svg{color:#fbbf24}.power-times.pt-off .pt-time{color:#fcd34d;background:#fbbf2414;box-shadow:inset 0 0 0 1px #fbbf2440,0 0 10px #fbbf2422}
      .power-times.pt-on .pt-label svg{color:#4ade80}.power-times.pt-on .pt-time{color:#86efac;background:#22c55e14;box-shadow:inset 0 0 0 1px #22c55e40,0 0 10px #22c55e22}
      .dial-fx{position:absolute;inset:9px;border-radius:50%;overflow:hidden;z-index:1;pointer-events:none;--fx1:#94a3b8;--fx2:#475569;--fx3:#cbd5e1;--fxo:.4}
      .dial-fx.fx-heat{--fx1:#ff9418;--fx2:#ef4444;--fx3:#fbbf24;--fxo:.75}.has-flame .fx-glow,.has-flame .fx-aurora{display:none}
      .dial-fx.fx-off{--fx1:#64748b;--fx2:#334155;--fx3:#94a3b8;--fxo:.3}
      .dial-fx>div{position:absolute;inset:0;border-radius:50%}
      .fx-aurora{inset:-25%!important;background:conic-gradient(from 0deg,transparent 0deg,var(--fx1) 60deg,transparent 130deg,var(--fx2) 200deg,transparent 260deg,var(--fx3) 320deg,transparent 360deg);filter:blur(28px);opacity:calc(var(--fxo) * .38);animation:sh-fx-spin 26s linear infinite}
      .fx-glow{background:radial-gradient(circle at 50% 78%,color-mix(in srgb,var(--fx1) 55%,transparent) 0%,transparent 55%),radial-gradient(circle at 50% 35%,#ffffff10 0%,transparent 45%);opacity:var(--fxo);animation:sh-fx-breathe 5s ease-in-out infinite}
      .fx-ring{inset:7%!important;background:repeating-conic-gradient(from 0deg,color-mix(in srgb,var(--fx1) 70%,#fff) 0deg .7deg,transparent .7deg 6deg);-webkit-mask:radial-gradient(circle,transparent 66%,#000 67%,#000 69.5%,transparent 70.5%);mask:radial-gradient(circle,transparent 66%,#000 67%,#000 69.5%,transparent 70.5%);opacity:calc(var(--fxo) * .7);animation:sh-fx-spin 80s linear infinite reverse}
      .fx-sweep{inset:7%!important;background:conic-gradient(from 0deg,transparent 0deg 300deg,color-mix(in srgb,var(--fx3) 60%,transparent) 352deg,#fff8 359deg,transparent 360deg);-webkit-mask:radial-gradient(circle,transparent 65%,#000 66.5%,#000 70%,transparent 71.5%);mask:radial-gradient(circle,transparent 65%,#000 66.5%,#000 70%,transparent 71.5%);opacity:var(--fxo);animation:sh-fx-spin 7s linear infinite}
      .fx-off .fx-sweep,.fx-off .fx-parts,.fx-idle .fx-sweep,.fx-idle .fx-parts{display:none}
      .fx-parts i{position:absolute;top:100%;height:100%;width:var(--sz);opacity:0;animation:sh-fx-rise var(--t) linear var(--d) infinite}.fx-parts i:before{content:'';position:absolute;left:0;top:0;width:var(--sz);height:var(--sz);border-radius:50%;background:var(--fx3);box-shadow:0 0 6px 1px var(--fx1)}
      .fx-idle .fx-parts i{animation-duration:calc(var(--t) * 1.8)}.fx-idle .fx-parts i:before{box-shadow:0 0 4px var(--fx1)}
      @keyframes sh-fx-spin{to{transform:rotate(360deg)}}
      @keyframes sh-fx-breathe{0%,100%{opacity:calc(var(--fxo) * .7);transform:scale(1)}50%{opacity:var(--fxo);transform:scale(1.06)}}
      @keyframes sh-fx-rise{0%{transform:translate(0,0);opacity:0}12%{opacity:.9}70%{opacity:.5}100%{transform:translate(var(--dx),-104%);opacity:0}}
      @media (prefers-reduced-motion:reduce){.dial-fx *{animation:none!important}.fx-parts{display:none}}
      ha-card{container-type:size;position:relative;display:block;width:100%;max-width:100%;aspect-ratio:var(--card-ratio,1.5);box-sizing:border-box;padding:0;overflow:hidden;border-radius:var(--card-radius,27px);border:1px solid #52606b;background:linear-gradient(145deg,#172027 0%,#080e12 42%,#121b21 100%);box-shadow:0 20px 45px #000d,inset 0 1px #ffffff40,inset 0 -4px 14px #000;}
      .device{box-sizing:border-box;position:absolute;inset:0;width:100%;height:100%;min-height:0;display:flex;flex-direction:column;padding:clamp(7px,1.15cqw,17px) clamp(7px,1.15cqw,17px) clamp(6px,.9cqw,13px);border-radius:var(--card-radius,27px);background:linear-gradient(150deg,#243139 0%,#10181d 17%,#080d11 72%,#1a242b 100%);box-shadow:inset 0 0 0 2px #060a0d,inset 0 0 0 4px #ffffff0b,inset 0 0 20px #000;}
      .screen{box-sizing:border-box;width:100%;min-width:0;flex:1 1 auto;min-height:0;aspect-ratio:var(--screen-ratio,1.9);margin-left:auto;margin-right:auto;position:relative;padding:clamp(8px,1.55cqw,22px) clamp(9px,1.7cqw,24px) clamp(7px,1.35cqw,19px);border:1px solid #65717b;border-radius:var(--screen-radius,clamp(9px,1.35cqw,19px));background:radial-gradient(ellipse at 50% 45%,#172329 0%,#0d151a 54%,#080e12 100%);box-shadow:inset 0 0 28px #000c,0 1px #ffffff2b,0 0 0 5px #0a1014,0 0 0 6px #34414a;overflow:hidden}.screen:before{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(120deg,#fff1,transparent 18%,transparent 78%,#0007)}
      .screen>*{position:relative;z-index:1}.header-shell{transform:translateY(calc(var(--header-inner-y,0) * 1cqh))}.group-header{display:flex;justify-content:space-between;align-items:flex-start}.brand{transform:translate(calc(var(--brand-group-x,0) * 1cqw),calc(var(--brand-group-y,0) * 1cqh));display:flex;align-items:center;gap:clamp(5px,1cqw,14px);min-width:0}.flame{color:var(--orange);font-size:clamp(22px,3.5cqw,49px);line-height:1;text-shadow:0 0 13px #ff8a0066}.brand-icon{transform:translate(calc(var(--brand-icon-x,0) * 1cqw),calc(var(--brand-icon-y,0) * 1cqh)) scale(var(--brand-icon-s,1));transform-origin:center center}.brand-name{transform:translate(calc(var(--brand-x,0) * 1cqw),calc(var(--brand-y,0) * 1cqh)) scale(var(--brand-s,1));transform-origin:left top}.brand b{font-size:clamp(13px,1.9cqw,27px);letter-spacing:2px}.brand small{display:block;color:var(--orange);font-size:clamp(8px,1.05cqw,15px);letter-spacing:2.1px;margin-top:5px}.clock{text-align:right;color:#c4cedb;transform:translate(calc((var(--date-group-x,0)) * 1cqw),calc((var(--date-group-y,0)) * 1cqh));font-size:clamp(7px,1.1cqw,16px);min-width:0;white-space:nowrap}.clock .date{transform:translate(calc(var(--date-x,0) * 1cqw),calc(var(--date-y,0) * 1cqh)) scale(var(--date-s,1));display:block}.clock strong{font-family:'7segment',monospace;display:block;margin-top:3px;color:#fff;font-size:clamp(20px,3cqw,43px);line-height:1;font-weight:300;letter-spacing:3px}.clock-time{transform:translate(calc(var(--clock-x,0) * 1cqw),calc(var(--clock-y,0) * 1cqh)) scale(var(--clock-s,1));transform-origin:top right}.signal{transform:translate(calc(var(--signal-x,0) * 1cqw),calc(var(--signal-y,0) * 1cqh)) scale(var(--signal-s,1));display:flex;align-items:flex-end;justify-content:flex-end;gap:3px;margin-top:6px;height:20px}.signal i{display:block;width:4px;border-radius:2px;background:#c6ced8;box-shadow:0 0 4px #c6ced855}.signal i:nth-child(1){height:6px}.signal i:nth-child(2){height:10px}.signal i:nth-child(3){height:14px}.signal i:nth-child(4){height:19px}.line{height:1px;margin:clamp(6px,1cqw,14px) 0 clamp(8px,1.3cqw,18px);transform:translateY(calc(var(--line-y,0) * 1cqh));background:linear-gradient(90deg,var(--orange),#505c65 38%,#505c65 70%,transparent)}
      .screen-grid{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.45fr) minmax(0,1fr);gap:clamp(3px,1cqw,10px);min-width:0;min-width:0;align-items:center;transform:translateY(calc(var(--row-offset,0) * 1cqh))}.side{display:flex;flex-direction:column;gap:4px;min-width:0;overflow:visible}.group-weather{transform:translate(calc(var(--weather-x,0) * 1cqw),calc(var(--weather-y,0) * 1cqh)) scale(var(--weather-s,1));}.group-climate{transform:translate(calc(var(--climate-x,0) * 1cqw),calc(var(--climate-y,0) * 1cqh)) scale(var(--climate-s,1));}.group-panel{transform:translate(calc(var(--panel-x,0) * 1cqw),calc(var(--panel-y,0) * 1cqh)) scale(calc(var(--panel-s,.89) * .76));transform-origin:bottom center}.screen-grid>.side:first-child{transform-origin:top left}.screen-grid>.center{transform-origin:top center}.screen-grid>.side:last-child{transform-origin:top right}.metric{transform:translate(calc(var(--item-x,0) * 1cqw),calc(var(--item-y,0) * 1cqh));min-height:clamp(34px,4.8cqw,68px);padding:clamp(5px,.85cqw,12px) 2px;border-bottom:1px solid #39454d;display:flex;align-items:center;gap:clamp(4px,.85cqw,12px);min-width:0}.metric-icon{width:clamp(20px,3cqw,43px);flex:0 0 clamp(20px,3cqw,43px);text-align:center;color:#e0e5ec;font-size:clamp(18px,2.65cqw,38px);line-height:1;text-shadow:0 2px 3px #000}.weather-icon svg{width:clamp(20px,2.7cqw,38px);height:clamp(20px,2.7cqw,38px);fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 2px 2px #000)}.metric.orange{transform:translate(calc(var(--humidity-x,0) * 1cqw),calc(var(--humidity-y,0) * 1cqh)) scale(var(--humidity-s,1))}.element-outdoor{transform:translate(calc(var(--outdoor-x,0) * 1cqw),calc(var(--outdoor-y,0) * 1cqh)) scale(var(--outdoor-s,1))}.element-wind{transform:translate(calc(var(--wind-x,0) * 1cqw),calc(var(--wind-y,0) * 1cqh)) scale(var(--wind-s,1))}.element-rain{transform:translate(calc(var(--rain-x,0) * 1cqw),calc(var(--rain-y,0) * 1cqh)) scale(var(--rain-s,1))}.element-rain strong{font-size:clamp(8px,1.15cqw,14px)!important;line-height:1.15!important;font-weight:600!important;white-space:normal;overflow-wrap:anywhere}.metric.orange .metric-icon{color:var(--orange);text-shadow:0 0 13px #ff8a0055}.metric label{display:block;white-space:normal;overflow-wrap:anywhere;color:#c3ccda;font-size:clamp(8px,1cqw,14px);margin-bottom:clamp(2px,.4cqw,5px)}.humidity-value{display:flex;align-items:baseline;gap:0;justify-content:flex-end}.humidity-int{transform:translate(calc(var(--humidity-int-x,0) * 1cqw),calc(var(--humidity-int-y,0) * 1cqh)) scale(var(--humidity-int-s,1));display:inline-block}.humidity-dec{transform:translate(calc(var(--humidity-dec-x,0) * 1cqw),calc(var(--humidity-dec-y,0) * 1cqh)) scale(var(--humidity-dec-s,1));display:inline-block}.humidity-unit{transform:translate(calc(var(--humidity-unit-x,0) * 1cqw),calc(var(--humidity-unit-y,0) * 1cqh)) scale(var(--humidity-unit-s,1));display:inline-block}.sh-dots{display:inline-flex;align-items:center;gap:3px;vertical-align:middle}.sh-dots i{width:5px;height:5px;border-radius:50%;background:currentColor;opacity:.25;animation:sh-dots-blink 1.1s ease-in-out infinite}.sh-dots i:nth-child(2){animation-delay:.18s}.sh-dots i:nth-child(3){animation-delay:.36s}@keyframes sh-dots-blink{0%,80%,100%{opacity:.25;transform:scale(.85)}40%{opacity:1;transform:scale(1)}}.temp .sh-dots{display:inline-flex;align-items:center;justify-content:center;gap:clamp(6px,1cqw,12px);vertical-align:middle;height:100%}.temp .sh-dots i{width:clamp(8px,1.2cqw,16px);height:clamp(8px,1.2cqw,16px);border-radius:50%;background:#fafbfc}.metric strong{display:block;color:#f6f8fb;font-size:clamp(13px,2cqw,28px);line-height:1.05;font-weight:500}.metric em{font-style:normal;color:#c6d0db;font-size:clamp(9px,1.3cqw,18px)}.center{display:flex;flex-direction:column;align-items:center}.dial{transform:translate(calc(var(--dial-x,0) * 1cqw),calc(var(--dial-y,0) * 1cqh)) scale(var(--dial-s,1));position:relative;width:min(100%,clamp(120px,29cqw,345px));height:auto;aspect-ratio:1;min-width:0;min-height:0;border-radius:50%;background:conic-gradient(from 215deg,var(--orange) 0deg,#ffad35 92deg,var(--orange) 129deg,#4d5962 130deg,#4d5962 235deg,transparent 236deg);box-shadow:0 0 20px #ff8a0040,0 0 0 2px #10181c,inset 0 0 10px #000}.dial:before{content:'';position:absolute;z-index:1;inset:12px;border-radius:50%;background:radial-gradient(circle at 43% 30%,#1a292f,#0b1318 66%,#070c10);box-shadow:inset 0 0 28px #000,0 0 0 1px #9aa4ae66}.dial.is-heating{box-shadow:0 0 24px color-mix(in srgb,var(--orange) 45%,transparent),0 0 0 2px #10181c,inset 0 0 10px #000}.flame-effect{display:none;position:absolute;inset:9px;border-radius:50%;overflow:hidden;z-index:1;pointer-events:none;opacity:var(--effect-opacity,.5);contain:strict}.flame-effect.is-active{display:block}.flame-effect::after{content:'';position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 50% 50%,transparent 55%,#0008 100%);pointer-events:none}.flame-effect.is-dim{opacity:calc(var(--effect-opacity,.5) * .35);filter:saturate(.45) brightness(.75)}.flame-layer{position:absolute;inset:0;transform:translate(calc(var(--effect-x,0) * 1cqw),calc(var(--effect-y,0) * 1cqh)) scale(var(--effect-s,1));transform-origin:50% 90%;isolation:isolate}.fl-glow{position:absolute;left:-15%;right:-15%;bottom:-25%;height:100%;mix-blend-mode:screen;border-radius:50%;background:radial-gradient(ellipse 55% 60% at 50% 100%,var(--fl-g1) 0%,var(--fl-g2) 34%,var(--fl-g3) 60%,transparent 76%);will-change:opacity;animation:sh-fl-glow 2.7s steps(1,end) infinite,sh-fl-breathe 3.3s ease-in-out infinite alternate}.fl-bed{position:absolute;left:14%;right:14%;bottom:11%;height:7%;border-radius:50%;background:radial-gradient(ellipse 50% 50% at 50% 50%,var(--fl-bed) 0%,transparent 72%);filter:blur(2px)}.fl-jets{position:absolute;left:20%;right:20%;bottom:12%;height:4%;filter:blur(1px);background:radial-gradient(ellipse 50% 100% at 50% 100%,var(--fl-jet) 0 34%,transparent 62%) 0 100%/9.09% 100% repeat-x;mix-blend-mode:screen;opacity:.9;will-change:opacity;animation:sh-fl-jet .23s steps(2,end) infinite alternate}.fl-t{position:absolute;bottom:12%;left:var(--x);width:calc(var(--w) * 20%);height:calc(var(--h) * 66%);margin-left:calc(var(--w) * -10%);transform-origin:50% 100%;background:linear-gradient(to top,var(--fl-c0) 0%,var(--fl-c1) 7%,var(--fl-c2) 20%,var(--fl-c3) 42%,var(--fl-c4) 66%,var(--fl-c5) 100%);filter:blur(2.4px);mix-blend-mode:screen;will-change:transform,opacity;animation:sh-fl-lick var(--t) cubic-bezier(.45,.05,.55,.95) var(--d) infinite alternate}.fl-t.fl-a{-webkit-mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 200' preserveAspectRatio='none'><path d='M52 0C50 30 70 48 82 82C96 120 98 160 84 182C72 198 28 200 16 182C2 160 6 122 22 92C30 76 38 70 40 52C46 66 48 74 54 80C60 56 48 30 52 0Z'/></svg>") center/100% 100% no-repeat;mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 200' preserveAspectRatio='none'><path d='M52 0C50 30 70 48 82 82C96 120 98 160 84 182C72 198 28 200 16 182C2 160 6 122 22 92C30 76 38 70 40 52C46 66 48 74 54 80C60 56 48 30 52 0Z'/></svg>") center/100% 100% no-repeat}.fl-t.fl-b{-webkit-mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 200' preserveAspectRatio='none'><path d='M46 0C54 26 40 46 54 70C60 58 58 44 66 30C72 62 96 98 94 140C92 176 74 200 50 200C24 200 6 178 6 142C6 104 30 84 36 52C38 30 44 18 46 0Z'/></svg>") center/100% 100% no-repeat;mask:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 200' preserveAspectRatio='none'><path d='M46 0C54 26 40 46 54 70C60 58 58 44 66 30C72 62 96 98 94 140C92 176 74 200 50 200C24 200 6 178 6 142C6 104 30 84 36 52C38 30 44 18 46 0Z'/></svg>") center/100% 100% no-repeat;animation-name:sh-fl-lick2}.fl-t::before{content:'';position:absolute;left:27%;right:27%;bottom:0;height:74%;border-radius:50% 50% 45% 45%/72% 72% 28% 28%;background:linear-gradient(to top,var(--fl-core) 0%,var(--fl-in1) 30%,var(--fl-in2) 62%,transparent 92%)}.fl-t::after{content:'';position:absolute;left:20%;right:20%;bottom:0;height:40%;border-radius:50% 50% 45% 45%/70% 70% 30% 30%;background:radial-gradient(ellipse 50% 62% at 50% 92%,var(--fl-core) 0%,var(--fl-core2) 45%,transparent 75%)}.fl-w{position:absolute;bottom:44%;left:var(--x);width:9%;height:16%;margin-left:-4.5%;border-radius:50% 50% 50% 50%/65% 65% 35% 35%;background:radial-gradient(ellipse 50% 60% at 50% 70%,var(--fl-c3) 0%,var(--fl-c4) 45%,transparent 72%);filter:blur(2px);mix-blend-mode:screen;opacity:0;will-change:transform,opacity;animation:sh-fl-rise var(--t) cubic-bezier(.3,.1,.6,1) var(--d) infinite}.flame-effect.fl-fire{--fl-c0:#3d8bff;--fl-c1:#ffd9a0;--fl-c2:#ffb43f;--fl-c3:#ff7a18e6;--fl-c4:#d9380a80;--fl-c5:#7a100000;--fl-core:#fffbea;--fl-core2:#ffe9a8b3;--fl-in1:#ffe39acc;--fl-in2:#ffb64a66;--fl-g1:#ff8a1e;--fl-g2:#ff5a0a99;--fl-g3:#8a1d0040;--fl-bed:#ffcf7a;--fl-jet:#7cc0ff}.flame-effect.fl-gas{--fl-c0:#e0f2fe;--fl-c1:#bae6fd;--fl-c2:#60a5fa;--fl-c3:#2563eb;--fl-c4:#4338cacc;--fl-c5:#6d28d900;--fl-core:#f0fbff;--fl-core2:#7dd3fcaa;--fl-in1:#bae6fdcc;--fl-in2:#38bdf866;--fl-g1:#2563ebcc;--fl-g2:#1d4ed866;--fl-g3:#1e3a8a22;--fl-bed:#93c5fd;--fl-jet:#a5d8ff}@keyframes sh-fl-lick{0%{transform:scale(.94,.86) skewX(2.5deg);opacity:.82}25%{transform:scale(1.03,1.04) skewX(-3deg)}55%{transform:scale(.97,1.13) skewX(1.5deg);opacity:1}80%{transform:scale(1.05,.95) skewX(-1.5deg)}100%{transform:scale(.99,1.09) skewX(3.5deg);opacity:.92}}@keyframes sh-fl-lick2{0%{transform:scale(1.02,1.06) skewX(-3deg);opacity:.95}30%{transform:scale(.95,.9) skewX(2deg);opacity:.8}60%{transform:scale(1.04,1.12) skewX(-1deg)}100%{transform:scale(.97,.94) skewX(4deg);opacity:1}}@keyframes sh-fl-rise{0%{transform:translate(0,0) scale(1,.9);opacity:0}12%{opacity:.85}55%{opacity:.45}100%{transform:translate(calc(var(--x) * .06 - 3%),-170%) scale(.35,.75);opacity:0}}@keyframes sh-fl-glow{0%{opacity:.86}17%{opacity:1}29%{opacity:.9}46%{opacity:.97}63%{opacity:.84}81%{opacity:1}}@keyframes sh-fl-breathe{0%{transform:scale(.96,.92)}100%{transform:scale(1.04,1.06)}}@keyframes sh-fl-jet{0%{opacity:.75}100%{opacity:1}}@media (prefers-reduced-motion:reduce){.flame-effect *{animation:none!important}.fl-w{display:none}}:host(.sh-lite) .fl-w,:host(.sh-lite) .fl-jets{display:none}.dial:after{content:'';position:absolute;z-index:1;inset:22px;border-radius:50%;border:1px solid #8f9aa555;box-shadow:inset 0 0 9px #000}.dial-content{position:relative;z-index:2;text-align:center}.dial .flame{font-size:clamp(20px,2.9cqw,41px);margin-top:clamp(1px,.25cqw,3px)}.dial-label{margin-top:9px;color:#e0e6ee;font-size:clamp(8px,1.05cqw,15px)}.temp{font-family:'7segment',monospace;transform:translate(calc((var(--room-x,0) - var(--dial-x,0)) * 1cqw / var(--dial-s,1)),calc((var(--room-y,0) - var(--dial-y,0)) * 1cqh / var(--dial-s,1))) scale(calc(var(--room-s,1) / var(--dial-s,1)));margin-top:8px;color:#fafbfc;font-size:clamp(31px,6.1cqw,82px);line-height:.92;letter-spacing:-5px;font-weight:300;text-shadow:0 3px 6px #000}.temp sup{font-size:calc(clamp(11px,1.8cqw,24px) * var(--room-unit-size,1));letter-spacing:0;margin-left:3px;vertical-align:baseline;line-height:1}.target .target-unit{vertical-align:baseline;line-height:1;margin-left:var(--target-unit-gap,4px)}.temp{letter-spacing:var(--room-letter-spacing,-5px)}.temp .temp-dec{font-size:calc(1em * var(--room-decimal-size,1));letter-spacing:var(--room-letter-spacing,-5px)}.target strong{letter-spacing:var(--target-letter-spacing,0)}.target .target-dec{font-size:calc(1em * var(--target-decimal-size,1));letter-spacing:var(--target-letter-spacing,0)}.target .target-unit{font-size:calc(1em * var(--target-unit-size,1));letter-spacing:0}.target{transform:translate(calc(var(--target-x,0) * 1cqw),calc(var(--target-y,0) * 1cqh)) scale(var(--target-s,1));margin-top:12px;color:var(--orange);font-size:clamp(7px,1cqw,13px);letter-spacing:.5px}.target strong{font-family:'7segment',monospace;display:block;margin-top:3px;color:#fff;font-size:calc(35px * var(--target-scale,1));font-weight:500;letter-spacing:var(--target-letter-spacing,0)}.adjust{transform:translate(calc(var(--adjust-x,0) * 1cqw),calc(var(--adjust-y,0) * 1cqh)) scale(var(--adjust-s,1));display:flex;gap:var(--adjust-gap,42px);margin-top:clamp(7px,1.1cqw,16px)}.adjust button{width:clamp(38px,calc(var(--adjust-button-size,66px) * .75),var(--adjust-button-size,66px));height:clamp(38px,calc(var(--adjust-button-size,66px) * .75),var(--adjust-button-size,66px));border-radius:50%;border:2px solid var(--orange);background:radial-gradient(circle at 32% 22%,#364149,#0a1115 70%);color:#f5f7fa;font-size:var(--adjust-icon-size,32px);display:flex;align-items:center;justify-content:center;line-height:1;box-shadow:0 0 0 5px #0a1014,0 0 14px #ff8a0035,inset 0 2px #ffffff24;cursor:pointer}.adjust button:hover{background:var(--orange);color:#111}
      .scheme-title.element-scheme,.scheme.element-scheme{transform:translate(calc(var(--scheme-x,0) * 1cqw),calc(var(--scheme-y,0) * 1cqh)) scale(var(--scheme-s,1))}.scheme{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(8px,1.2cqw,16px);align-items:stretch;justify-content:end}
@keyframes sh-pulse{0%{box-shadow:0 0 0 0 rgba(239,68,68,0.7)}70%{box-shadow:0 0 0 8px rgba(239,68,68,0)}100%{box-shadow:0 0 0 0 rgba(239,68,68,0)}}
.scheme-alert-btn{position:absolute;top:-4px;right:-4px;width:18px;height:18px;border-radius:50%;background:#ef4444;border:1.5px solid #fff;color:#fff;font-size:11px;font-weight:900;display:flex;align-items:center;justify-content:center;cursor:pointer;z-index:15;box-shadow:0 0 8px #ef4444;animation:sh-pulse 1.5s infinite}
.scheme-card{position:relative;box-sizing:border-box;width:100%;cursor:pointer;user-select:none;padding:clamp(4px,.6cqw,10px) 0;background:none;border:0;box-shadow:none;text-align:center;transition:transform .2s cubic-bezier(.2,.8,.2,1);display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:clamp(4px,.6cqw,9px)}
.scheme-card:hover{transform:translateY(-2px)}
.scheme-card:active{transform:translateY(0)}
.scheme-header{position:absolute;top:clamp(1px,.3cqw,5px);left:50%;transform:translateX(clamp(9px,1.5cqw,23px));z-index:3;display:flex;align-items:center;gap:3px;margin:0;width:auto}
.scheme-badge{display:none}
.scheme-led{width:clamp(6px,.75cqw,10px);height:clamp(6px,.75cqw,10px);border-radius:50%;background:#2e3a44;border:1px solid #1a2228;box-shadow:inset 0 1px 2px #000;transition:all .2s ease}
.scheme-card.active .scheme-led{background:#ff9418;box-shadow:0 0 9px #ff9418,0 0 2px #fff}
.scheme-icon{position:relative;display:flex;align-items:center;justify-content:center;width:clamp(38px,5.4cqw,82px);height:clamp(38px,5.4cqw,82px);margin:0;border-radius:50%;color:#9eb2c2;background:radial-gradient(circle at 35% 22%,#53616a 0%,#26333a 26%,#0b1216 70%);border:2px solid #111a20;box-shadow:0 0 0 3px #05090c,0 0 0 4px #26333a,0 7px 12px rgba(0,0,0,.65),inset 0 3px 5px rgba(255,255,255,.18),inset 0 -8px 13px #000;transition:all .24s cubic-bezier(.2,.8,.2,1)}
.scheme-icon:after{content:'';position:absolute;inset:-8px;border-radius:50%;border:1px solid rgba(255,255,255,.07);transition:all .24s ease}
.scheme-icon svg{width:52%;height:52%;filter:drop-shadow(0 2px 4px rgba(0,0,0,.55));transition:all .22s ease}
.scheme-card.active .scheme-icon{color:var(--orange,#ff9418);border-color:var(--orange,#ff9418);box-shadow:0 0 0 3px #05090c,0 0 0 4px #26333a,0 0 17px rgba(255,148,24,.6),inset 0 3px 5px rgba(255,255,255,.2),inset 0 -8px 13px #000}
.scheme-card.active .scheme-icon:after{border-color:rgba(255,148,24,.35);box-shadow:0 0 15px rgba(255,148,24,.25)}
.scheme-card.active .scheme-icon svg{filter:drop-shadow(0 0 8px rgba(255,148,24,.65))}
.scheme-card .scheme-label{display:block;color:#cbd6e2;font-size:clamp(7px,.9cqw,11.5px);font-weight:700;letter-spacing:0.04em;line-height:1.2;text-transform:uppercase}
.scheme-card .scheme-label small{font-size:clamp(6px,.75cqw,9px);font-weight:500;opacity:0.85;letter-spacing:0.5px}
.scheme-card.active .scheme-label{color:#fff;text-shadow:0 0 8px rgba(255,148,24,0.4),0 1px 2px rgba(0,0,0,0.8)}
      .modal-backdrop{position:fixed;inset:0;width:100vw;height:100vh;overflow-y:auto;z-index:99999;display:flex;align-items:center;justify-content:center;padding:clamp(8px,2vw,16px);background:rgba(2,6,9,0.78);backdrop-filter:blur(6px);box-sizing:border-box}.modal{position:relative;width:min(420px,90%);max-height:min(82vh,720px);overflow:hidden;display:flex;flex-direction:column;box-sizing:border-box;margin:auto;min-height:0;padding:22px;border:1px solid #66737e;border-radius:16px;background:linear-gradient(145deg,#1c2a31,#091115);box-shadow:0 20px 50px #000d,inset 0 1px #fff2}.confirm-backdrop .modal{overflow-y:auto;overscroll-behavior:contain}.modal{overflow-y:auto}.modal-close{position:absolute;top:8px;right:12px;border:0;background:none;color:#d9e0e8;font-size:28px;cursor:pointer}.modal-title{color:var(--orange);font-weight:700;letter-spacing:2px;margin-bottom:15px}.tabs{display:flex;flex:1;min-height:0;flex-direction:column;gap:7px;overflow-y:auto;overflow-x:hidden;overscroll-behavior:contain;touch-action:pan-y;-webkit-overflow-scrolling:touch;padding:2px 3px 8px}.menu-section{flex-shrink:0;border:1px solid #ffffff1a;border-radius:9px;background:#ffffff06;overflow:hidden}.menu-section.open{border-color:#ff941866;background:#ff94180b}.menu-head{display:grid;grid-template-columns:25px 1fr 20px;align-items:center;width:100%;padding:12px 10px;border:0;background:transparent;color:#cbd5df;text-align:left;cursor:pointer}.menu-head:hover{background:#ffffff0b}.menu-head span{color:var(--orange);font-size:16px}.menu-head b{font-size:11px;letter-spacing:.7px}.menu-head i{color:var(--orange);font-style:normal;text-align:center;font-size:10px}.menu-body{padding:12px 14px 14px;border-top:1px solid #ffffff18;color:#c4ced9;line-height:1.5}.menu-body p{margin:8px 0 0;color:#98a5b3;font-size:12px}
.sh-hyst-group{margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid #ffffff12}
.sh-hyst-group:last-child{margin-bottom:0;padding-bottom:0;border-bottom:none}
.sh-hyst-label{display:flex;justify-content:space-between;align-items:center;font-size:12px;font-weight:600;color:#d8e2ec;margin-bottom:4px}
.sh-hyst-desc{font-size:11px;color:#8c9dae;margin-bottom:8px;line-height:1.35}
.sh-hyst-controls{display:flex;align-items:center;gap:8px}
.sh-step-btn{width:32px;height:32px;border-radius:6px;background:#1e2c34;border:1px solid #ffffff25;color:#fff;font-size:16px;font-weight:bold;cursor:pointer;display:flex;align-items:center;justify-content:center;transition:background .15s ease}
.sh-step-btn:hover{background:#2d414d;border-color:var(--orange)}
.sh-slider{flex:1;accent-color:var(--orange);cursor:pointer;height:6px}
.sh-hyst-val{min-width:54px;text-align:right;font-size:13px;font-weight:700;color:var(--orange)}
.sh-field-row{display:flex;flex-direction:column;gap:5px;padding:8px 0;border-bottom:1px solid #ffffff10}
.sh-field-row:last-child{border-bottom:none}
.sh-field-header{display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#a0b0be}
.sh-field-controls{display:flex;gap:8px;align-items:center}
.sh-field-input{flex:1;background:#091217;border:1px solid #ffffff25;border-radius:6px;color:#f0f4f8;padding:6px 9px;font-size:12px;box-sizing:border-box}
.sh-field-input:focus{border-color:var(--orange);outline:none}
.sh-toggle-btn{position:relative;width:38px;height:22px;background:#23313a;border-radius:11px;border:1px solid #ffffff30;cursor:pointer;transition:all .2s ease;flex-shrink:0;padding:0}
.sh-toggle-btn.on{background:var(--orange);border-color:var(--orange)}
.sh-toggle-knob{position:absolute;top:2px;left:2px;width:16px;height:16px;border-radius:50%;background:#ffffff;transition:transform .2s ease}
.sh-toggle-btn.on .sh-toggle-knob{transform:translateX(16px);background:#0b1216}
.sh-reset-btn{margin-top:12px;width:100%;padding:8px;border-radius:7px;border:1px solid #ffffff20;background:#ffffff08;color:#c0ccd8;cursor:pointer;font-size:11px}
.sh-reset-btn:hover{background:#ffffff15;color:#fff}.popup-choice{display:flex;gap:7px;flex-wrap:wrap}.popup-choice button{flex:1;padding:9px 7px;border:1px solid #ffffff20;border-radius:7px;background:#ffffff08;color:#b9c4d0;font-size:11px;cursor:pointer}.popup-choice button.active{border-color:var(--orange);color:var(--orange);background:#ff941813}.control-panel{position:relative;isolation:isolate;box-sizing:border-box;width:100%;transform-origin:bottom center;justify-content:center;flex:0 0 auto;height:calc(clamp(58px,7cqw,90px) + calc(var(--panel-h,0) * 1cqh));min-height:calc(clamp(20px,3cqw,34px) + calc(var(--panel-h,0) * 1cqh));overflow:hidden;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:clamp(0px,calc(var(--panel-gap,2) * 1cqw),80px);align-items:start;align-content:start;margin-top:20px;padding:2px 3px 0;background:none}.control-panel:before{content:'';position:absolute;inset:0;z-index:-1;background:linear-gradient(180deg,#10191e00,#080d11aa);pointer-events:none}.control{position:relative;z-index:1;width:100%;min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center;color:#aeb8c5;font-size:clamp(6px,.85cqw,12px);letter-spacing:.5px}.button{position:relative;display:flex;align-items:center;justify-content:center;width:clamp(40px,6.2cqw,76px);height:clamp(40px,6.2cqw,76px);margin:0 auto 3px;border-radius:50%;border:1px solid #65727d;background:radial-gradient(circle at 34% 23%,#52606a 0%,#28343b 22%,#121b20 52%,#05090c 78%);box-shadow:0 8px 10px #000c,0 0 0 5px #080e12,0 0 0 6px #26323a,inset 0 3px 4px #ffffff38,inset 0 -9px 12px #000d;color:#dfe5ec;font-size:clamp(19px,2.45cqw,30px);line-height:1}.button:before{content:'';position:absolute;inset:5px;border-radius:50%;border:1px solid #ffffff20;box-shadow:inset 0 0 0 2px #0006}.button svg{position:relative;z-index:1;width:clamp(21px,3cqw,37px);height:clamp(21px,3cqw,37px);fill:none;stroke:currentColor;stroke-width:2.7;stroke-linecap:round;stroke-linejoin:round;filter:drop-shadow(0 2px 2px #000)}.is-disabled{filter:saturate(.35) brightness(.58)}.is-disabled .control.settings{filter:none}.control.active{color:var(--orange)}.control.active .button{border:2px solid var(--orange);color:var(--orange);box-shadow:0 0 19px #ff8a0055,0 8px 10px #000c,0 0 0 5px #080e12,0 0 0 6px #2a2116,inset 0 3px 4px #ffffff38,inset 0 -9px 12px #000d}.control.power:not(.active) .button{color:#88939d;border-color:#59636c;box-shadow:0 6px 10px #000c,0 0 0 5px #080e12,0 0 0 6px #1a2329,inset 0 3px 4px #ffffff15}.control.fire .button svg{fill:currentColor;stroke:currentColor;stroke-width:1.7}.control small{display:block;color:#9faab7;font-size:clamp(6px,.75cqw,11px);margin-top:2px}.control.active small{color:var(--orange)}

/* Reference-matched industrial dashboard skin (1.0.2). */
:host{--orange:#ff951f;--ink:#070d11;--steel:#53616a;--white:#f1f4f7}
ha-card{border-radius:var(--card-radius,27px);border:2px solid #344149;background:linear-gradient(145deg,#263238 0%,#111a20 16%,#080e12 62%,#1b252b 100%);box-shadow:0 24px 55px #000e,inset 0 2px #ffffff36,inset 0 -5px 18px #000,0 0 0 1px #06090b}
.device{padding:clamp(10px,calc(var(--frame-width,2.4) * 1cqw),36px) clamp(10px,calc(var(--frame-width,2.4) * 1cqw),36px) 0;border-radius:var(--card-radius,27px);background:linear-gradient(150deg,#18242a 0%,#0b1217 42%,#071015 78%,#1d282e 100%);box-shadow:inset 0 0 0 2px #05090b,inset 0 0 0 4px #ffffff0d,inset 0 0 25px #000}
.screen{flex:1 1 auto;border-radius:var(--screen-radius,clamp(14px,1.8cqw,28px));padding:clamp(12px,2.1cqw,32px) clamp(14px,2.3cqw,36px) clamp(10px,1.8cqw,28px);border:2px solid #52616a;background:radial-gradient(ellipse at 50% 38%,#1b272d 0%,#10191e 52%,#080f13 100%);box-shadow:inset 0 0 35px #000e,0 1px #ffffff30,0 0 0 6px #080d11,0 0 0 7px #3d4a52}
.screen:after{content:'';position:absolute;inset:0;pointer-events:none;background:radial-gradient(circle at 18% 82%,#ffffff05 0 1px,transparent 2px),radial-gradient(circle at 83% 20%,#ffffff04 0 1px,transparent 2px);background-size:5px 5px;opacity:.32;mix-blend-mode:screen}
.group-header{padding:0 0 clamp(7px,1.1cqw,16px);min-height:clamp(36px,7cqw,105px)}
.brand .flame{color:#ff951f;font-size:clamp(24px,4.4cqw,68px);filter:drop-shadow(0 0 7px #ff8a0066)}
.brand b{font-size:clamp(18px,3cqw,44px);letter-spacing:1px;color:#f4f6f8}.brand small{font-size:clamp(10px,1.7cqw,25px);letter-spacing:2px;color:#ff951f}
.clock strong{font-size:clamp(28px,5.2cqw,78px);color:#f5f7fa;letter-spacing:2px}.clock{font-size:clamp(9px,1.4cqw,21px);color:#c9d2db}
.screen-grid{grid-template-columns:minmax(0,1fr) minmax(0,1.35fr) minmax(0,1fr);gap:clamp(7px,2cqw,30px);align-items:center;flex:1;min-height:0}.screen-grid{position:relative;width:100%;height:100%}.group-climate{position:absolute;left:calc(50% + var(--climate-x,0) * 1%);top:calc(50% + var(--climate-y,0) * 1%);transform:translate(-50%,-50%) scale(var(--climate-s,1));transform-origin:center center}
.side{gap:clamp(4px,1cqw,16px)}
.metric{min-height:clamp(48px,7cqw,104px);padding:clamp(7px,1.2cqw,18px) 2px;border-bottom:1px solid #3e4a51;gap:clamp(7px,1.2cqw,18px)}
.metric label{font-size:clamp(9px,1.6cqw,24px);color:#d0d8df}.metric strong{font-size:clamp(16px,3.1cqw,46px);color:#f3f5f7}.metric em{font-size:.55em;color:#e8edf1}.metric-icon{width:clamp(24px,4.5cqw,68px);height:clamp(24px,4.5cqw,68px);color:#e9eef2}.weather-icon{color:#dce5ec}
.dial{width:min(100%,clamp(150px,34cqw,520px));background:conic-gradient(from 215deg,var(--orange) 0deg,#ffad35 96deg,var(--orange) 132deg,#4d5962 133deg,#4d5962 236deg,transparent 237deg);box-shadow:0 0 25px #ff8a0055,0 0 0 2px #10181c,inset 0 0 16px #000}
.dial:before{inset:9px;background:radial-gradient(circle at 50% 45%,#162229 0%,#0a1115 72%);box-shadow:inset 0 0 28px #000,0 0 0 1px #69757d,0 0 0 2px #0a0f12}
.dial:after{inset:15px;border:1px solid #526068;opacity:.8}
.dial-content{z-index:2}.dial .temp{font-size:clamp(34px,7.5cqw,110px);color:#f6f8fa;text-shadow:0 2px 6px #000}.dial .target{font-size:clamp(18px,3.6cqw,52px);color:#f6f8fa}
.scheme-title{font-size:clamp(10px,1.5cqw,22px);color:#cbd4db;letter-spacing:.5px;text-align:right}.scheme-card{padding:clamp(4px,.6cqw,12px) 0;background:none;border:0;box-shadow:none}.scheme-icon{width:clamp(38px,6.6cqw,100px);height:clamp(38px,6.6cqw,100px)}.scheme-card span{font-size:clamp(7px,1.2cqw,18px)}
.control-panel{margin-top:clamp(8px,1.5cqw,24px);padding:0 clamp(5px,3cqw,46px);align-items:center;background:linear-gradient(180deg,#10191e00,#080d11aa);border-radius:0 0 clamp(16px,2.4cqw,38px) clamp(16px,2.4cqw,38px)}
.control{font-size:clamp(8px,1.5cqw,22px);color:#b9c4cd;text-transform:uppercase}.control.active{color:var(--orange)}
.button{width:clamp(42px,8.4cqw,128px);height:clamp(42px,8.4cqw,128px);margin:0 auto clamp(3px,.6cqw,9px);border:2px solid #111a20;box-shadow:0 0 0 4px #05090c,0 0 0 5px #26333a,0 9px 14px #000c,inset 0 3px 5px #ffffff30,inset 0 -10px 15px #000;background:radial-gradient(circle at 35% 22%,#53616a 0%,#26333a 25%,#0b1216 68%);transform:scale(var(--panel-button-size,1));transform-origin:center}
.control.active .button{border-color:var(--orange);box-shadow:0 0 0 4px #05090c,0 0 0 5px #26333a,0 0 13px #ff8a0080,inset 0 3px 5px #ffffff30}.button svg{width:clamp(22px,3.7cqw,56px);height:clamp(22px,3.7cqw,56px)}
.flame-effect{inset:9px;width:auto;height:auto}
.dial .dial-label{margin-top:clamp(4px,.7cqw,10px);font-size:clamp(8px,1.45cqw,21px);letter-spacing:.2px;color:#dce4ea}.dial .target{margin-top:clamp(5px,1cqw,15px);font-size:clamp(8px,1.35cqw,20px);line-height:1.05;color:var(--orange);font-weight:500}.dial .target strong{display:block;margin-top:clamp(2px,.3cqw,5px);font-size:clamp(16px,3.2cqw,46px);color:#f6f8fa;font-weight:500}.dial .flame{font-size:clamp(18px,3.4cqw,50px);color:var(--orange)}
.center{justify-content:center;min-height:0;overflow:visible}.dial{width:min(100%,clamp(140px,29cqw,440px));flex:0 1 auto}.adjust{flex-shrink:0;margin-top:clamp(4px,.6cqw,9px)}
.center{position:relative}.adjust{position:absolute;left:50%;bottom:clamp(7px,1.4cqh,22px);margin:0;z-index:5;transform:translate(calc(-50% + var(--adjust-x,0) * 1cqw),calc(var(--adjust-y,0) * 1cqh)) scale(var(--adjust-s,1))}
.dial{width:min(100%,clamp(42px,29cqw,440px),calc(100cqh - 125px))}
.adjust{bottom:clamp(10px,2cqw,30px)}
/* 1.0.3: geometry of the climate dial is fixed and independent of the temperature typography */
ha-card{--dial-size:min(clamp(42px,29cqw,440px),calc(100cqh - 125px))}
.center.group-climate{width:var(--dial-size);min-width:var(--dial-size);max-width:var(--dial-size)}
.dial{flex:0 0 auto;aspect-ratio:auto;width:var(--dial-size);height:var(--dial-size);min-width:var(--dial-size);min-height:var(--dial-size);max-width:var(--dial-size);max-height:var(--dial-size)}
.dial-content{position:absolute;left:0;right:0;top:0;width:100%;height:auto;z-index:2}

    .group-climate{position:absolute;left:calc(50% + var(--climate-x,0) * 1%);top:calc(50% + var(--climate-y,0) * 1%);transform:translate(-50%,-50%) scale(var(--climate-s,1));transform-origin:center center}
.group-weather{grid-column:1}
.group-humidity{transform:translate(calc(var(--humidity-x,0) * 1cqw),calc(var(--humidity-y,0) * 1cqh)) scale(var(--humidity-s,1))}.screen-grid>.side:last-child{grid-column:3}
.screen-grid{position:static}
ha-card{--ui-scale:clamp(.01,min(calc(100cqw / 600px),calc(100cqh / (600px / var(--card-ratio,1.5)))),10)}.device{width:calc(100% / var(--ui-scale));height:calc(100% / var(--ui-scale));transform:scale(var(--ui-scale));transform-origin:top left;container-type:size}
<style data-beta-theme>
/* Beta Stage 1: block-based light glass skin. Backend markup and service handlers stay unchanged. */
ha-card.sh-theme-light{--orange:#f28a16;--ink:#17212b;--steel:#c8d0d8;--white:#17212b;background:var(--sh-shell-bg)!important;border:1px solid var(--sh-frame-border)!important;box-shadow:var(--sh-shell-shadow)!important;color:var(--sh-text)!important}
.sh-theme-light .device{background:var(--sh-device-bg);box-shadow:var(--sh-device-shadow)}
.sh-theme-light .screen{background:var(--sh-screen-bg);border:2px solid var(--sh-screen-border);box-shadow:var(--sh-screen-shadow)}
.sh-theme-light .screen:before{background:linear-gradient(120deg,#ffffff33,transparent 20%,transparent 76%,#0002)}
.sh-theme-light .brand b,.sh-theme-light .clock strong{color:#17212b;text-shadow:none}
.sh-theme-light .clock{color:#334155}.sh-theme-light .brand small{color:#e8790b}
.sh-theme-light .metric{background:linear-gradient(145deg,var(--sh-glass-hi),var(--sh-glass-lo));border:1px solid var(--sh-glass-border);border-bottom-color:#cbd5e1;border-radius:clamp(12px,1.4cqw,22px);padding-left:clamp(7px,1.2cqw,18px);padding-right:clamp(7px,1.2cqw,18px);box-shadow:inset 0 1px #ffffff18,0 7px 16px #64748b33}
.sh-theme-light .metric label{color:#334155}.sh-theme-light .metric strong{color:#17212b;text-shadow:none}.sh-theme-light .metric em{color:#475569}.sh-theme-light .metric-icon{color:#1e3a56;text-shadow:none}.sh-theme-light .metric.orange .metric-icon{color:#f59e0b;text-shadow:0 0 8px #f59e0b66}
.sh-theme-light .scheme-title{color:#334155}.sh-theme-light .scheme-card .scheme-label{color:#17212b;text-shadow:none}.sh-theme-light .scheme-icon{color:#1e3a56;background:linear-gradient(145deg,#ffffff,#dce4eb);border-color:#ffffff;box-shadow:0 0 0 3px #d0d8df,0 7px 14px #64748b44,inset 0 2px 5px #fff,inset 0 -5px 9px #b8c4cf}.sh-theme-light .scheme-icon:after{border-color:#94a3b866}.sh-theme-light .scheme-card.active .scheme-icon{color:#f28a16;border-color:#f28a16;box-shadow:0 0 0 3px #fff,0 0 18px #f59e0b88,inset 0 2px 5px #fff}.sh-theme-light .scheme-card.active .scheme-label{color:#17212b;text-shadow:none}
.sh-theme-light .control-panel{padding-top:clamp(7px,1cqw,14px)}
.sh-theme-light .control{color:#334155}.sh-theme-light .button{background:radial-gradient(circle at 35% 22%,#ffffff 0%,#e5ebf0 58%,#c2ccd5 100%);border-color:#ffffff;box-shadow:0 0 0 4px #d6dee5,0 7px 13px #64748b55,inset 0 2px 4px #fff,inset 0 -5px 9px #aab7c2;color:#17212b}.sh-theme-light .control.active .button{border-color:#f28a16;box-shadow:0 0 0 4px #fff,0 0 16px #f59e0b99,0 7px 13px #64748b55,inset 0 2px 4px #fff}.sh-theme-light .control.active{color:#d96d00}.sh-theme-light .control.power:not(.active) .button{color:#475569;border-color:#c3ccd5;box-shadow:0 0 0 4px #e2e8f0,0 6px 10px #64748b44,inset 0 2px 4px #fff}
.sh-theme-light .modal{background:linear-gradient(145deg,#ffffff,#eef2f5);border-color:#cbd5e1;box-shadow:0 20px 50px #33415555,inset 0 1px #fff;color:#17212b}.sh-theme-light .modal-close{color:#475569}.sh-theme-light .modal-title{color:#d96f00}.sh-theme-light .menu-section{background:#ffffffaa;border-color:#cbd5e1}.sh-theme-light .menu-head{background:linear-gradient(90deg,#f8fafc,#e8edf1);color:#17212b}.sh-theme-light .menu-body{color:#334155}.sh-theme-light .menu-body p,.sh-theme-light .sh-hyst-desc{color:#64748b}.sh-theme-light .sh-hyst-label,.sh-theme-light .sh-field-header{color:#334155}.sh-theme-light .sh-step-btn,.sh-theme-light .sh-field-input{background:#f8fafc;color:#17212b;border-color:#cbd5e1}.sh-theme-light .popup-choice button,.sh-theme-light .sh-reset-btn{background:#f8fafc;color:#334155;border-color:#cbd5e1}
@media(max-width:780px){
  ha-card.sh-theme-light{aspect-ratio:auto!important}
  .sh-theme-light .device{height:auto!important}
  .sh-theme-light .screen{aspect-ratio:auto!important;min-height:690px;padding:12px 10px 10px}
  .sh-theme-light .screen-grid{height:auto!important;min-height:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto;gap:12px;align-items:stretch}
  .sh-theme-light .screen-grid>.group-weather{grid-column:1;grid-row:1;transform:none!important;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;align-items:stretch}
  .sh-theme-light .screen-grid>.group-weather .metric{min-height:64px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:6px 4px;gap:4px}
  .sh-theme-light .screen-grid>.group-weather .metric label{font-size:clamp(7px,2.2vw,11px)}
  .sh-theme-light .screen-grid>.group-weather .metric strong{font-size:clamp(12px,3.7vw,22px)}
  .sh-theme-light .screen-grid>.group-weather .metric-icon{width:24px;height:24px;font-size:20px;flex-basis:24px}
  .sh-theme-light .screen-grid>.group-climate{grid-column:1;grid-row:2;position:relative!important;left:auto!important;top:auto!important;width:min(100%,430px)!important;min-width:0!important;max-width:100%!important;transform:none!important;margin:0 auto}
  .sh-theme-light .screen-grid>.side:last-child{grid-column:1;grid-row:3;transform:none!important;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:start}
  .sh-theme-light .screen-grid>.side:last-child .metric{min-height:66px}.sh-theme-light .screen-grid>.side:last-child .group-humidity{grid-column:1/-1}
  .sh-theme-light .screen-grid>.side:last-child .scheme-title{grid-column:1/-1;text-align:center;margin-top:4px}.sh-theme-light .screen-grid>.side:last-child .scheme{grid-column:1/-1;justify-content:center}
  .sh-theme-light .control-panel{margin-top:14px;min-height:76px;height:auto;padding:10px 3px 8px}
  .sh-theme-light .control{font-size:clamp(7px,2vw,11px)}.sh-theme-light .button{width:clamp(42px,13vw,64px);height:clamp(42px,13vw,64px)}
}
@media(max-width:480px){.sh-theme-light .screen{min-height:760px}.sh-theme-light .screen-grid>.group-weather{grid-template-columns:1fr}.sh-theme-light .screen-grid>.group-weather .metric{min-height:48px;flex-direction:row;justify-content:flex-start;text-align:left;padding:6px 10px}.sh-theme-light .screen-grid>.group-weather .metric-icon{margin-right:4px}.sh-theme-light .screen-grid>.side:last-child{grid-template-columns:1fr}.sh-theme-light .screen-grid>.side:last-child .group-humidity,.sh-theme-light .screen-grid>.side:last-child .scheme-title,.sh-theme-light .screen-grid>.side:last-child .scheme{grid-column:1}.sh-theme-light .scheme{grid-template-columns:repeat(2,minmax(0,1fr))!important}.sh-theme-light .control-panel{grid-template-columns:repeat(5,minmax(0,1fr));gap:0}.sh-theme-light .control small{display:none}}
@media(prefers-reduced-motion:reduce){.sh-theme-light *,.sh-theme-light *::before,.sh-theme-light *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important}}
.sh-status .sh-theme-toggle{display:inline-flex;align-items:center;justify-content:center;width:clamp(24px,4cqw,48px);height:clamp(24px,4cqw,48px);padding:0;border:1px solid currentColor;border-radius:50%;background:rgba(255,255,255,.12);color:inherit;box-shadow:0 2px 8px #0005,inset 0 1px 1px #fff4;cursor:pointer;touch-action:manipulation;transition:transform .18s ease,background .18s ease,box-shadow .18s ease}.sh-status .sh-theme-toggle:hover,.sh-status .sh-theme-toggle:focus-visible{background:rgba(255,255,255,.24);box-shadow:0 0 0 2px #ff941866,0 3px 10px #0006;outline:none;transform:scale(1.06)}.sh-status .sh-theme-toggle svg{width:58%;height:58%;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}.sh-theme-light .sh-status .sh-theme-toggle{color:#536578;background:rgba(255,255,255,.68);border-color:#b6c5d4}.sh-theme-dark .sh-status .sh-theme-toggle{color:#ffbe63;background:rgba(20,30,38,.72);border-color:#65727d}@media(max-width:480px){.sh-status{gap:5px!important}.sh-status .sh-theme-toggle{width:34px;height:34px}}
/* 0.9.3 blocks use the bottom panel's glass gradient; opacity controls: 0% opaque, 100% transparent; outlines stay visible. */
ha-card .lb-glass{opacity:1!important}
ha-card.sh-theme-dark .lb-glass{background:linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--blk-o,1) * 11%),transparent) 0%,color-mix(in srgb,#fff calc(var(--blk-o,1) * 5%),transparent) 45%,color-mix(in srgb,#0a121a calc(var(--blk-o,1) * 35%),transparent) 100%)!important}
ha-card.sh-theme-light .lb-glass{background:linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--blk-o,1) * 80%),transparent) 0%,color-mix(in srgb,#fff calc(var(--blk-o,1) * 55%),transparent) 55%,color-mix(in srgb,#e9eef2 calc(var(--blk-o,1) * 65%),transparent) 100%)!important}
ha-card .lb-edge{opacity:1!important}
ha-card .lb:not(.lb-shaped){border:1px solid var(--lb-line,#ffffff33);border-radius:calc(var(--lb-r,1.8) * 1cqw);box-sizing:border-box}
ha-card .lb:not(.lb-shaped) .lb-glass{border:0!important}
:host(.sh-m) ha-card .shm-c .lb{border:1px solid var(--lb-line,#ffffff33)!important;border-radius:20px!important;box-sizing:border-box}
:host(.sh-m) ha-card .shm-c .lb-glass{border:0!important}
ha-card.sh-theme-dark .control-panel{border-color:#ffffff66!important;background:linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--pnl-o,1)*100%),transparent) 0%,color-mix(in srgb,#fff calc(var(--pnl-o,1)*88%),transparent) 45%,color-mix(in srgb,#0a121a calc(var(--pnl-o,1)*100%),transparent) 100%)!important}
ha-card.sh-theme-light .control-panel{border-color:#7b889688!important;background:linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--pnl-o,1)*100%),transparent) 0%,color-mix(in srgb,#f4f6f8 calc(var(--pnl-o,1)*100%),transparent) 55%,color-mix(in srgb,#e9eef2 calc(var(--pnl-o,1)*100%),transparent) 100%)!important}
</style><style data-block-layout>
/* Stage G: reference-like glass rails and adaptive block flow. Hidden metrics
   leave no empty slot because the side rails use grid auto-flow. */
.sh-theme-dark .screen-grid>.side:first-child,.sh-theme-light .screen-grid>.side:first-child{display:grid;grid-auto-flow:row;grid-auto-rows:max-content;align-content:center;gap:clamp(6px,.9cqw,14px)}
.sh-theme-dark .screen-grid>.side:last-child,.sh-theme-light .screen-grid>.side:last-child{display:grid;grid-template-columns:1fr;grid-auto-flow:row;align-content:center;gap:clamp(7px,1cqw,16px)}
.sh-theme-dark .screen-grid>.side .metric,.sh-theme-light .screen-grid>.side .metric{min-height:clamp(48px,5.4cqw,82px);padding:clamp(7px,1cqw,14px) clamp(9px,1.15cqw,18px);border:1px solid var(--glass-border,#ffffff22);border-radius:clamp(12px,1.4cqw,22px);background:linear-gradient(145deg,var(--glass-hi,#ffffff12),var(--glass-lo,#07101888));box-shadow:inset 0 1px #ffffff18,0 7px 16px #0005;backdrop-filter:blur(8px)}
.sh-theme-dark .screen-grid>.side .metric label,.sh-theme-light .screen-grid>.side .metric label{font-size:clamp(9px,1.05cqw,15px);letter-spacing:.02em}.sh-theme-dark .screen-grid>.side .metric strong,.sh-theme-light .screen-grid>.side .metric strong{font-size:clamp(15px,2cqw,30px)}
.sh-theme-dark .screen-grid>.side:last-child .scheme-title,.sh-theme-light .screen-grid>.side:last-child .scheme-title{margin-top:clamp(2px,.3cqw,6px);padding:0 clamp(4px,1cqw,12px);text-align:center}
.sh-theme-dark .screen-grid>.side:last-child .scheme,.sh-theme-light .screen-grid>.side:last-child .scheme{width:100%;padding:clamp(8px,.8cqw,14px);box-sizing:border-box;border:1px solid var(--glass-border,#ffffff22);border-radius:clamp(14px,1.6cqw,24px);background:linear-gradient(145deg,var(--glass-hi,#ffffff10),var(--glass-lo,#07101899));box-shadow:inset 0 1px #ffffff18,0 8px 18px #0005;backdrop-filter:blur(8px)}
.sh-theme-dark .screen-grid>.group-weather .metric:only-child,.sh-theme-light .screen-grid>.group-weather .metric:only-child{min-height:clamp(64px,7cqw,100px)}
@media(min-width:781px){.sh-theme-dark .screen-grid>.group-weather,.sh-theme-light .screen-grid>.group-weather{grid-template-columns:1fr}.sh-theme-dark .screen-grid>.side:last-child .group-humidity,.sh-theme-light .screen-grid>.side:last-child .group-humidity{grid-column:1}.sh-theme-dark .screen-grid>.side:last-child .scheme-title,.sh-theme-light .screen-grid>.side:last-child .scheme-title,.sh-theme-dark .screen-grid>.side:last-child .scheme,.sh-theme-light .screen-grid>.side:last-child .scheme{grid-column:1}}
@media(max-width:780px){
  ha-card.sh-theme-dark,ha-card.sh-theme-light{aspect-ratio:auto!important}
  .sh-theme-dark .device,.sh-theme-light .device{height:auto!important}
  .sh-theme-dark .screen,.sh-theme-light .screen{aspect-ratio:auto!important;min-height:690px;padding:12px 10px 10px}
  .sh-theme-dark .screen-grid,.sh-theme-light .screen-grid{height:auto!important;min-height:0;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto;gap:12px;align-items:stretch}
  .sh-theme-dark .screen-grid>.group-weather,.sh-theme-light .screen-grid>.group-weather{grid-column:1;grid-row:1;transform:none!important;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;align-items:stretch}
  .sh-theme-dark .screen-grid>.group-weather .metric,.sh-theme-light .screen-grid>.group-weather .metric{min-height:64px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:8px 6px;gap:4px}
  .sh-theme-dark .screen-grid>.group-weather .metric label,.sh-theme-light .screen-grid>.group-weather .metric label{font-size:clamp(7px,2.2vw,11px)}
  .sh-theme-dark .screen-grid>.group-weather .metric strong,.sh-theme-light .screen-grid>.group-weather .metric strong{font-size:clamp(12px,3.7vw,22px)}
  .sh-theme-dark .screen-grid>.group-weather .metric-icon,.sh-theme-light .screen-grid>.group-weather .metric-icon{width:24px;height:24px;font-size:20px;flex-basis:24px}
  .sh-theme-dark .screen-grid>.group-climate,.sh-theme-light .screen-grid>.group-climate{grid-column:1;grid-row:2;position:relative!important;left:auto!important;top:auto!important;width:min(100%,430px)!important;min-width:0!important;max-width:100%!important;transform:none!important;margin:0 auto}
  .sh-theme-dark .screen-grid>.side:last-child,.sh-theme-light .screen-grid>.side:last-child{grid-column:1;grid-row:3;transform:none!important;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;align-items:start}
  .sh-theme-dark .screen-grid>.side:last-child .metric,.sh-theme-light .screen-grid>.side:last-child .metric{min-height:66px}.sh-theme-dark .screen-grid>.side:last-child .group-humidity,.sh-theme-light .screen-grid>.side:last-child .group-humidity{grid-column:1/-1}
  .sh-theme-dark .screen-grid>.side:last-child .scheme-title,.sh-theme-light .screen-grid>.side:last-child .scheme-title{grid-column:1/-1}.sh-theme-dark .screen-grid>.side:last-child .scheme,.sh-theme-light .screen-grid>.side:last-child .scheme{grid-column:1/-1;justify-content:center}
  .sh-theme-dark .control-panel,.sh-theme-light .control-panel{margin-top:14px;min-height:76px;height:auto;padding:10px 3px 8px}
  .sh-theme-dark .control,.sh-theme-light .control{font-size:clamp(7px,2vw,11px)}.sh-theme-dark .button,.sh-theme-light .button{width:clamp(42px,13vw,64px);height:clamp(42px,13vw,64px)}
}
@media(max-width:480px){.sh-theme-dark .screen,.sh-theme-light .screen{min-height:760px}.sh-theme-dark .screen-grid>.group-weather,.sh-theme-light .screen-grid>.group-weather{grid-template-columns:1fr}.sh-theme-dark .screen-grid>.group-weather .metric,.sh-theme-light .screen-grid>.group-weather .metric{min-height:48px;flex-direction:row;justify-content:flex-start;text-align:left;padding:6px 10px}.sh-theme-dark .screen-grid>.group-weather .metric-icon,.sh-theme-light .screen-grid>.group-weather .metric-icon{margin-right:4px}.sh-theme-dark .screen-grid>.side:last-child,.sh-theme-light .screen-grid>.side:last-child{grid-template-columns:1fr}}
</style><style data-design-tokens>
:host{font-family:var(--sh-font,Arial,Helvetica,sans-serif)}
ha-card,.device,.screen,.brand,.clock,.metric,.scheme,.control-panel,.button,.scheme-icon,.dial .temp,.dial .target strong{transition:background .45s ease,border-color .45s ease,box-shadow .45s ease,color .45s ease,filter .45s ease,text-shadow .45s ease}
@media(prefers-reduced-motion:reduce){.sh-theme-dark,.sh-theme-dark *,.sh-theme-dark *::before,.sh-theme-dark *::after,.sh-theme-light,.sh-theme-light *,.sh-theme-light *::before,.sh-theme-light *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important}}
ha-card{--orange:var(--sh-accent,#ff951f);--glass-hi:var(--sh-glass-hi,#ffffff12);--glass-lo:var(--sh-glass-lo,#07101888);--glass-border:var(--sh-glass-border,#ffffff22);--dial-size:min(clamp(42px,var(--sh-dial-width,40cqw),440px),calc(100cqh - 125px));border-radius:var(--card-radius,var(--sh-card-radius,27px));border:2px solid var(--sh-frame-border,#344149);background:var(--sh-shell-bg);box-shadow:var(--sh-shell-shadow);color:var(--sh-text,#f1f4f7)}
.device{border-radius:var(--card-radius,var(--sh-card-radius,27px));background:var(--sh-device-bg);box-shadow:var(--sh-device-shadow)}
.screen{border-color:var(--sh-screen-border);background:var(--sh-screen-bg);box-shadow:var(--sh-screen-shadow)}
.sh-theme-light{--orange:var(--sh-accent,#f28a16)}
ha-card.sh-theme-light{background:var(--sh-shell-bg)!important;border-color:var(--sh-frame-border)!important;box-shadow:var(--sh-shell-shadow)!important;color:var(--sh-text,#17212b)!important}
.sh-theme-light .device{background:var(--sh-device-bg);box-shadow:var(--sh-device-shadow)}
.sh-theme-light .screen{border-color:var(--sh-screen-border);background:var(--sh-screen-bg);box-shadow:var(--sh-screen-shadow)}
.sh-theme-dark .brand,.sh-theme-dark .clock,.sh-theme-light .brand,.sh-theme-light .clock{padding:clamp(8px,1.15cqw,18px);border:1px solid var(--sh-glass-border);border-radius:var(--sh-panel-radius);background:linear-gradient(145deg,var(--sh-glass-hi),var(--sh-glass-lo));box-shadow:inset 0 1px #ffffff18,0 7px 16px #0005;backdrop-filter:blur(8px)}
.sh-theme-dark .screen-grid>.side:first-child,.sh-theme-light .screen-grid>.side:first-child,.sh-theme-dark .screen-grid>.side:last-child,.sh-theme-light .screen-grid>.side:last-child{gap:var(--sh-rail-gap)}
.sh-theme-dark .screen-grid>.side .metric,.sh-theme-light .screen-grid>.side .metric,.sh-theme-dark .screen-grid>.side:last-child .scheme,.sh-theme-light .screen-grid>.side:last-child .scheme{border-radius:var(--sh-block-radius)}
.sh-theme-dark .control-panel,.sh-theme-light .control-panel{border:1px solid var(--sh-glass-border);border-radius:var(--sh-panel-radius);background:linear-gradient(145deg,var(--sh-glass-hi),var(--sh-glass-lo));box-shadow:inset 0 1px #ffffff18,0 8px 18px #0005;backdrop-filter:blur(8px)}
.dial .temp,.dial .target strong{font-family:var(--sh-display-font,"7segment",monospace)}
.dial .temp{font-size:var(--sh-temp-size,clamp(34px,14cqw,130px))}
.dial .target strong{font-size:var(--sh-target-size,clamp(16px,5.5cqw,62px))}
</style><style data-reference-composition>
/* Reference composition: transparent card canvas; only independent objects carry glass surfaces. */
ha-card.sh-theme-dark,ha-card.sh-theme-light{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;overflow:visible!important}
.sh-theme-dark .device,.sh-theme-light .device{background:transparent!important;box-shadow:none!important;border-radius:0!important;padding:0!important;overflow:visible!important}
.sh-theme-dark .screen,.sh-theme-light .screen{background:transparent!important;border:0!important;box-shadow:none!important;border-radius:0!important;padding:clamp(8px,1.4cqw,22px) clamp(8px,1.65cqw,26px) clamp(8px,1.25cqw,18px)!important;overflow:visible!important}
.sh-theme-dark .screen:before,.sh-theme-light .screen:before,.sh-theme-dark .screen:after,.sh-theme-light .screen:after{display:none!important}
.sh-theme-dark .line,.sh-theme-light .line{display:none}
.sh-theme-dark .header-shell,.sh-theme-light .header-shell{margin-bottom:clamp(5px,.9cqw,14px)}
.sh-theme-dark .group-header,.sh-theme-light .group-header{gap:clamp(12px,1.8cqw,28px);min-height:clamp(58px,10cqw,128px)}
.sh-theme-dark .brand,.sh-theme-light .brand{flex:0 1 39%;max-width:39%;padding:clamp(9px,1.2cqw,18px) clamp(12px,1.6cqw,26px);border:1px solid var(--sh-glass-border,#ffffff35);border-radius:clamp(18px,2.4cqw,38px);background:linear-gradient(135deg,var(--sh-glass-hi,#ffffff16),var(--sh-glass-lo,#0710188c));box-shadow:inset 0 1px #ffffff25,0 10px 22px #0005;backdrop-filter:blur(12px)}
.sh-theme-dark .clock,.sh-theme-light .clock{flex:0 1 31%;display:grid;grid-template-columns:1fr auto;grid-template-areas:'time signal' 'date date';align-content:center;align-items:center;column-gap:clamp(8px,1.1cqw,16px);padding:clamp(9px,1.2cqw,18px) clamp(12px,1.6cqw,26px);border:1px solid var(--sh-glass-border,#ffffff35);border-radius:clamp(18px,2.4cqw,38px);background:linear-gradient(135deg,var(--sh-glass-hi,#ffffff16),var(--sh-glass-lo,#0710188c));box-shadow:inset 0 1px #ffffff25,0 10px 22px #0005;backdrop-filter:blur(12px)}
.sh-theme-dark .clock-time,.sh-theme-light .clock-time{grid-area:time;margin:0;text-align:left}.sh-theme-dark .clock .date,.sh-theme-light .clock .date{grid-area:date;text-align:left;margin-top:clamp(4px,.55cqw,8px)}.sh-theme-dark .signal,.sh-theme-light .signal{grid-area:signal;margin:0;height:auto}
.sh-theme-dark .screen-grid,.sh-theme-light .screen-grid{grid-template-columns:minmax(0,27%) minmax(0,46%) minmax(0,27%);gap:0;align-items:center}
.sh-theme-dark .screen-grid>.side:first-child,.sh-theme-light .screen-grid>.side:first-child,.sh-theme-dark .screen-grid>.side:last-child,.sh-theme-light .screen-grid>.side:last-child{padding:0;background:transparent;box-shadow:none;border-radius:0;backdrop-filter:none}
.sh-theme-dark .screen-grid>.side .metric,.sh-theme-light .screen-grid>.side .metric{min-height:clamp(55px,6.8cqw,98px);margin:clamp(5px,.75cqw,12px) 0;padding:clamp(8px,1.1cqw,16px) clamp(10px,1.35cqw,22px);border:1px solid var(--sh-glass-border,#ffffff35);border-radius:clamp(17px,2.1cqw,32px);background:linear-gradient(135deg,var(--sh-glass-hi,#ffffff16),var(--sh-glass-lo,#071018a8));box-shadow:inset 0 1px #ffffff20,0 8px 18px #0005;backdrop-filter:blur(12px)}
.sh-theme-dark .screen-grid>.side .metric strong,.sh-theme-light .screen-grid>.side .metric strong{font-size:clamp(16px,2.3cqw,35px);font-weight:600}.sh-theme-dark .screen-grid>.side .metric label,.sh-theme-light .screen-grid>.side .metric label{font-size:clamp(9px,1.12cqw,16px)}
.sh-theme-dark .screen-grid>.side:last-child .group-humidity,.sh-theme-light .screen-grid>.side:last-child .group-humidity{margin-top:clamp(5px,.75cqw,12px)}
.sh-theme-dark .screen-grid>.side:last-child .scheme-title,.sh-theme-light .screen-grid>.side:last-child .scheme-title{margin-top:clamp(8px,1.2cqw,18px);font-size:clamp(10px,1.35cqw,19px)}
.sh-theme-dark .screen-grid>.side:last-child .scheme,.sh-theme-light .screen-grid>.side:last-child .scheme{padding:clamp(10px,1.3cqw,20px);border:1px solid var(--sh-glass-border,#ffffff35);border-radius:clamp(20px,2.5cqw,38px);background:linear-gradient(135deg,var(--sh-glass-hi,#ffffff16),var(--sh-glass-lo,#071018a8));box-shadow:inset 0 1px #ffffff20,0 10px 22px #0005;backdrop-filter:blur(12px)}
.sh-theme-dark .group-climate,.sh-theme-light .group-climate{z-index:2}
ha-card.sh-theme-dark,ha-card.sh-theme-light{--dial-size:min(clamp(220px,41cqw,590px),calc(100cqh - 175px))}
.sh-theme-dark .dial,.sh-theme-light .dial{width:var(--dial-size);height:var(--dial-size);background:conic-gradient(from 220deg,var(--orange) 0deg,#ffc15a 82deg,var(--orange) 118deg,#b1bdc7 119deg,#52616c 212deg,#313d47 244deg,transparent 245deg);box-shadow:0 0 32px #ff8a0066,0 0 0 3px #172129,0 0 0 9px #87939d66,inset 0 0 20px #000}
.sh-theme-dark .dial:before,.sh-theme-light .dial:before{inset:12px;background:radial-gradient(circle at 45% 30%,#1c2b33 0%,#0b141a 60%,#050a0d 100%);box-shadow:inset 0 0 38px #000,0 0 0 1px #b5c0c888,0 0 0 4px #0a1014}
.sh-theme-dark .dial:after,.sh-theme-light .dial:after{inset:19px;border-color:#82909b99;box-shadow:inset 0 0 12px #000}
.sh-theme-dark .dial .temp,.sh-theme-light .dial .temp{font-size:clamp(44px,11cqw,158px);letter-spacing:-.07em;text-shadow:0 0 12px #e8f4ff55,0 3px 6px #000}
.sh-theme-dark .dial .target strong,.sh-theme-light .dial .target strong{font-size:clamp(25px,5.6cqw,78px)}
.sh-theme-dark .adjust,.sh-theme-light .adjust{gap:clamp(42px,7cqw,102px)}
.sh-theme-dark .adjust button,.sh-theme-light .adjust button{width:clamp(44px,5.7cqw,82px);height:clamp(44px,5.7cqw,82px)}
.sh-theme-dark .control-panel,.sh-theme-light .control-panel{margin-top:clamp(12px,1.8cqw,26px);min-height:clamp(72px,8.8cqw,122px);padding:clamp(9px,1.2cqw,18px) clamp(12px,2.6cqw,42px);border:1px solid var(--sh-glass-border,#ffffff35);border-radius:clamp(24px,3.2cqw,50px);background:linear-gradient(135deg,var(--sh-glass-hi,#ffffff16),var(--sh-glass-lo,#071018a8));box-shadow:inset 0 1px #ffffff20,0 10px 24px #0005;backdrop-filter:blur(12px)}
.sh-theme-dark .control-panel .button,.sh-theme-light .control-panel .button{width:clamp(46px,6.9cqw,100px);height:clamp(46px,6.9cqw,100px)}
/* Theme parity: same geometry at every breakpoint; only token colors differ. */
@media(max-width:780px){.sh-theme-dark .group-header,.sh-theme-light .group-header{min-height:0}.sh-theme-dark .brand,.sh-theme-light .brand{max-width:50%}.sh-theme-dark .clock,.sh-theme-light .clock{flex-basis:42%}.sh-theme-dark .screen-grid,.sh-theme-light .screen-grid{grid-template-columns:1fr;grid-template-rows:auto auto auto;gap:12px}.sh-theme-dark .screen-grid>.group-weather,.sh-theme-light .screen-grid>.group-weather{grid-column:1;grid-row:1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px}.sh-theme-dark .screen-grid>.group-weather .metric,.sh-theme-light .screen-grid>.group-weather .metric{margin:0;min-height:64px;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:8px 6px}.sh-theme-dark .screen-grid>.group-climate,.sh-theme-light .screen-grid>.group-climate{grid-column:1;grid-row:2;position:relative!important;left:auto!important;top:auto!important;width:min(100%,430px)!important;min-width:0!important;max-width:100%!important;transform:none!important;margin:0 auto}.sh-theme-dark .screen-grid>.side:last-child,.sh-theme-light .screen-grid>.side:last-child{grid-column:1;grid-row:3;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}.sh-theme-dark .screen-grid>.side:last-child .group-humidity,.sh-theme-light .screen-grid>.side:last-child .group-humidity{grid-column:1/-1;margin:0}.sh-theme-dark .screen-grid>.side:last-child .scheme-title,.sh-theme-light .screen-grid>.side:last-child .scheme-title{grid-column:1/-1}.sh-theme-dark .screen-grid>.side:last-child .scheme,.sh-theme-light .screen-grid>.side:last-child .scheme{grid-column:1/-1}.sh-theme-dark .control-panel,.sh-theme-light .control-panel{margin-top:14px;min-height:76px;height:auto}}
@media(max-width:480px){.sh-theme-dark .screen-grid>.group-weather,.sh-theme-light .screen-grid>.group-weather{grid-template-columns:1fr}.sh-theme-dark .screen-grid>.group-weather .metric,.sh-theme-light .screen-grid>.group-weather .metric{min-height:48px;flex-direction:row;justify-content:flex-start;text-align:left}.sh-theme-dark .screen-grid>.side:last-child,.sh-theme-light .screen-grid>.side:last-child{grid-template-columns:1fr}.sh-theme-dark .control-panel,.sh-theme-light .control-panel{grid-template-columns:repeat(5,minmax(0,1fr));gap:0}.sh-theme-dark .control small,.sh-theme-light .control small{display:none}}
@media(prefers-reduced-motion:reduce){.sh-theme-dark *,.sh-theme-dark *::before,.sh-theme-dark *::after,.sh-theme-light *,.sh-theme-light *::before,.sh-theme-light *::after{animation-duration:.001ms!important;animation-iteration-count:1!important;transition-duration:.001ms!important}}
.sh-theme-dark .dial,.sh-theme-light .dial{overflow:visible}
.sh-theme-dark .dial-content,.sh-theme-light .dial-content{position:absolute;inset:0;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;box-sizing:border-box}
.sh-theme-dark .dial .temp,.sh-theme-light .dial .temp{transform:none!important;margin:0!important;font-size:clamp(50px,7.4cqw,112px)!important;line-height:.9;letter-spacing:-.07em}
.sh-theme-dark .dial .temp sup,.sh-theme-light .dial .temp sup{font-size:.2em;margin-left:.15em}
.sh-theme-dark .dial .target,.sh-theme-light .dial .target{position:absolute;left:0;right:0;bottom:9%;transform:none!important;margin:0!important;text-align:center}
.sh-theme-dark .dial .target strong,.sh-theme-light .dial .target strong{font-size:clamp(28px,4.4cqw,66px)!important;line-height:.9}
.sh-theme-dark .dial .target .target-unit,.sh-theme-light .dial .target .target-unit{font-size:.34em}
.sh-theme-dark .center.group-climate,.sh-theme-light .center.group-climate{width:var(--dial-size);min-width:var(--dial-size);max-width:var(--dial-size)}
.sh-theme-dark .adjust,.sh-theme-light .adjust{position:absolute;left:50%;bottom:clamp(8px,1.3cqw,18px);transform:translateX(-50%)!important;margin:0!important;z-index:6}
.sh-theme-dark .dial .target,.sh-theme-light .dial .target{bottom:13%}
.sh-theme-dark .center.group-climate .adjust,.sh-theme-light .center.group-climate .adjust{top:calc(var(--dial-size) - clamp(62px,6.8cqw,96px));bottom:auto;width:100%;justify-content:space-between;gap:0;padding:0 12%;box-sizing:border-box}
ha-card.sh-theme-dark,ha-card.sh-theme-light{--ui-scale:1!important;width:100%!important;height:auto!important;aspect-ratio:var(--card-ratio,1.64)!important}
.sh-theme-dark .device,.sh-theme-light .device{position:relative!important;inset:auto!important;width:100%!important;height:100%!important;min-height:0!important;transform:none!important;transform-origin:initial!important;container-type:size}
.sh-theme-dark .screen,.sh-theme-light .screen{width:100%!important;height:100%!important;min-height:0!important;aspect-ratio:auto!important;flex:1 1 auto!important}
ha-card.sh-theme-dark,ha-card.sh-theme-light{--dial-size:min(clamp(200px,36cqw,540px),calc(100cqh - 220px))}
.sh-theme-dark .dial .adjust,.sh-theme-light .dial .adjust{position:absolute!important;left:0!important;right:0!important;top:auto!important;bottom:7%!important;width:100%!important;display:flex!important;justify-content:space-between!important;align-items:center!important;padding:0 12%!important;box-sizing:border-box!important;transform:none!important;z-index:20!important}
/* Stage D responsive flow: portrait cards stack even when the viewport is wider than 780px;
   mobile cards grow with their content so the bottom rail never overlays the screen. */
@media (max-width:780px), (orientation:portrait) and (min-width:781px){
  ha-card.sh-theme-dark,ha-card.sh-theme-light{aspect-ratio:auto!important;height:auto!important;min-height:0!important}
  .sh-theme-dark .device,.sh-theme-light .device{height:auto!important;min-height:0!important}
  .sh-theme-dark .screen,.sh-theme-light .screen{height:auto!important;min-height:0!important;flex:none!important}
  .sh-theme-dark .screen-grid,.sh-theme-light .screen-grid{height:auto!important;min-height:0!important;display:grid;grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto;gap:12px;align-items:stretch}
  .sh-theme-dark .screen-grid>.group-weather,.sh-theme-light .screen-grid>.group-weather{grid-column:1;grid-row:1;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:7px;transform:none!important}
  .sh-theme-dark .screen-grid>.group-climate,.sh-theme-light .screen-grid>.group-climate{grid-column:1;grid-row:2;position:relative!important;left:auto!important;top:auto!important;width:min(100%,430px)!important;min-width:0!important;max-width:100%!important;transform:none!important;margin:0 auto}
  .sh-theme-dark .screen-grid>.side:last-child,.sh-theme-light .screen-grid>.side:last-child{grid-column:1;grid-row:3;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;transform:none!important}
  .sh-theme-dark .screen-grid>.side:last-child .group-humidity,.sh-theme-light .screen-grid>.side:last-child .group-humidity,.sh-theme-dark .screen-grid>.side:last-child .scheme-title,.sh-theme-light .screen-grid>.side:last-child .scheme-title,.sh-theme-dark .screen-grid>.side:last-child .scheme,.sh-theme-light .screen-grid>.side:last-child .scheme{grid-column:1/-1}
  ha-card.sh-theme-dark,ha-card.sh-theme-light{--dial-size:min(72cqw,360px)}
  .sh-theme-dark .control-panel,.sh-theme-light .control-panel{margin-top:14px;height:auto;min-height:76px}
}
@media(max-width:480px){
  .sh-theme-dark .screen-grid>.group-weather,.sh-theme-light .screen-grid>.group-weather{grid-template-columns:1fr}
  .sh-theme-dark .screen-grid>.group-weather .metric,.sh-theme-light .screen-grid>.group-weather .metric{min-height:48px;flex-direction:row;justify-content:flex-start;text-align:left}
  .sh-theme-dark .screen-grid>.side:last-child,.sh-theme-light .screen-grid>.side:last-child{grid-template-columns:1fr}
}
/* Layer order: surrounding objects < central dial < bottom navigation. */
.sh-theme-dark .device,.sh-theme-light .device{position:relative!important;z-index:0!important}
.sh-theme-dark .screen,.sh-theme-light .screen{position:relative!important;z-index:1!important}
.sh-theme-dark .header-shell,.sh-theme-light .header-shell,.sh-theme-dark .screen-grid>.side,.sh-theme-light .screen-grid>.side{position:relative;z-index:1}
.sh-theme-dark .center.group-climate,.sh-theme-light .center.group-climate{z-index:5!important}
.sh-theme-dark .control-panel,.sh-theme-light .control-panel{position:relative!important;z-index:20!important}
</style><style data-layout-override>ha-card{aspect-ratio:var(--card-ratio,1.5);border-radius:var(--card-radius,27px);overflow:hidden}.screen{flex:1 1 0;min-height:0;aspect-ratio:auto}.screen-grid{position:relative;width:100%;height:100%;grid-template-columns:30% 40% 30%;grid-template-rows:100%;gap:0;align-items:center}</style><style data-reference-background>
/* Stage D1: background scene, blur, tint and the large glass container of the reference. */
ha-card.sh-theme-dark,ha-card.sh-theme-light{position:relative;isolation:isolate;overflow:hidden!important;border-radius:var(--card-radius,20px)!important}
.sh-bg{position:absolute;inset:0;z-index:0;overflow:hidden;border-radius:inherit;pointer-events:none}
.sh-bg-img{position:absolute;inset:calc(var(--bgblur,0px) * -2.2);background:var(--bgimg) center/cover no-repeat;filter:blur(var(--bgblur,0px));transform:translateZ(0)}
.sh-bg-tint{position:absolute;inset:0}
.sh-theme-dark .sh-bg-tint{background:rgba(4,9,15,var(--bgdim,0))}
.sh-theme-light .sh-bg-tint{background:rgba(255,255,255,var(--bgdim,0))}
.sh-theme-dark .device,.sh-theme-light .device{z-index:1}
.sh-theme-dark .screen,.sh-theme-light .screen{padding:5cqh 4.6cqw 21.5cqh!important}
</style><style data-reference-panel>
/* Stage D2: bottom control rail — five equal columns, round metal buttons, orange glowing active state. */
ha-card.sh-theme-dark .control-panel,ha-card.sh-theme-light .control-panel{position:absolute!important;left:2.35cqw!important;right:2.35cqw!important;bottom:6.5cqh!important;top:auto!important;width:auto!important;height:calc(15cqh + var(--panel-h,0) * 1cqh)!important;border-radius:calc(7.5cqh + var(--panel-h,0) * .5cqh)!important;-webkit-backdrop-filter:blur(18px) saturate(1.15);backdrop-filter:blur(18px) saturate(1.15);min-height:0!important;margin:0!important;padding:0 1cqw!important;box-sizing:border-box;display:grid!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;gap:0!important;align-items:center!important;align-content:center!important;justify-items:center;overflow:visible!important;border-radius:3.5cqw!important;transform:translate(calc(var(--panel-x,0) * 1cqw),calc(var(--panel-y,0) * 1cqh)) scale(var(--panel-s,1))!important;transform-origin:50% 50%!important;-webkit-backdrop-filter:blur(var(--gblur,14px)) saturate(1.1);backdrop-filter:blur(var(--gblur,14px)) saturate(1.1)}
ha-card.sh-theme-dark .control-panel:before,ha-card.sh-theme-light .control-panel:before{display:none!important}
ha-card.sh-theme-dark .control-panel{border:1px solid #ffffff2e!important;background:linear-gradient(180deg,#ffffff1c 0%,#ffffff0d 45%,#0a121a59 100%)!important;box-shadow:0 14px 34px #000a,inset 0 1px #ffffff40,inset 0 -1px #00000066!important}
ha-card.sh-theme-light .control-panel{border:1px solid #ffffffe6!important;background:linear-gradient(180deg,#ffffffcc 0%,#ffffff8c 55%,#e9eef2a6 100%)!important;box-shadow:0 14px 30px #7b88964a,inset 0 1px #fff,inset 0 -1px #cfd6dc!important}
ha-card.sh-theme-dark .control-panel .control,ha-card.sh-theme-light .control-panel .control{display:flex;align-items:center;justify-content:center;width:auto!important;height:100%;margin:0;font-size:0}
ha-card.sh-theme-dark .control-panel .button,ha-card.sh-theme-light .control-panel .button{box-sizing:border-box;width:calc(7.35cqw * var(--panel-button-size,1))!important;height:calc(7.35cqw * var(--panel-button-size,1))!important;margin:0!important;transform:none!important;border-radius:50%;transition:box-shadow .3s ease,border-color .3s ease,color .3s ease}
ha-card.sh-theme-dark .control-panel .button:before,ha-card.sh-theme-light .control-panel .button:before{content:none!important;display:none!important}
ha-card.sh-theme-dark .control-panel .button svg,ha-card.sh-theme-light .control-panel .button svg{width:3.8cqw!important;height:3.8cqw!important;stroke-width:2.6;filter:none}
ha-card.sh-theme-dark .control-panel .control.settings .button svg,ha-card.sh-theme-light .control-panel .control.settings .button svg{fill:currentColor!important;stroke:none!important}
ha-card.sh-theme-dark .control-panel .control.fire .button svg,ha-card.sh-theme-light .control-panel .control.fire .button svg{fill:currentColor;stroke:currentColor;stroke-width:1.2}
ha-card.sh-theme-dark .control-panel .control.fire .button svg .in{fill:#0c1318;stroke:none;opacity:.55}
ha-card.sh-theme-light .control-panel .control.fire .button svg .in{fill:#fff;stroke:none;opacity:.7}
ha-card.sh-theme-dark .control-panel .button{border:2px solid #5d6a75!important;background:radial-gradient(circle at 50% 30%,#2b353d 0%,#161e24 55%,#0a0f14 100%)!important;box-shadow:0 8px 14px #0009,inset 0 1px 2px #ffffff22!important;color:#b3bec9!important}
ha-card.sh-theme-dark .control-panel .control.active .button{border:2px solid #ff8a1f!important;color:#ff8a1f!important;box-shadow:0 0 18px #ff8a0088,0 0 6px #ff8a0099,0 8px 14px #0009,inset 0 0 12px #ff8a002e!important}
ha-card.sh-theme-dark .control-panel .control.power.active .button{color:#ff6a1a!important}
ha-card.sh-theme-dark .control-panel .control.power:not(.active) .button{color:#8e99a4!important}
ha-card.sh-theme-light .control-panel .button{border:2px solid #ffffff!important;background:radial-gradient(circle at 40% 24%,#ffffff 0%,#eef2f5 55%,#cdd5dc 100%)!important;box-shadow:0 8px 14px #64748b55,inset 0 2px 4px #fff,inset 0 -6px 10px #b0bcc7!important;color:#26323d!important}
ha-card.sh-theme-light .control-panel .control.active .button{border:2px solid #f28a16!important;color:#f28a16!important;box-shadow:0 0 18px #f59e0bb0,0 8px 14px #64748b55,inset 0 2px 4px #fff!important}
ha-card.sh-theme-light .control-panel .control.power.active .button{color:#e8570f!important}
ha-card.sh-theme-light .control-panel .control.power:not(.active) .button{color:#475569!important}
ha-card.sh-theme-dark .control-panel .control.active,ha-card.sh-theme-light .control-panel .control.active{color:inherit}
</style><style data-reference-dial>
/* Stage D3: central dial — brushed metal bezel, orange glowing arc, dark glossy face, 7-segment digits. */
ha-card .center.group-climate .dial.rd{--rd:var(--dial-size);background:none!important;box-shadow:none!important;border:0!important;overflow:visible!important}
ha-card .center.group-climate .dial.rd:before,ha-card .center.group-climate .dial.rd:after{content:none!important;display:none!important}
ha-card .center.group-climate .dial.rd:not(.rd-fx) .dial-fx{display:none!important}ha-card .center.group-climate .dial.rd .flame-effect{z-index:1}
.dial.rd .rd-bezel{position:absolute;inset:0;border-radius:50%;z-index:0;pointer-events:none}
.dial.rd .rd-bezel>i{position:absolute;display:block;border-radius:50%}
.dial.rd .rd-metal{inset:0;background:conic-gradient(from 0deg,#8d96a0 0deg,#68727d 40deg,#444d57 95deg,#363e47 140deg,#242b32 190deg,#3a434c 250deg,#6b7580 320deg,#8d96a0 360deg);-webkit-mask:radial-gradient(closest-side,transparent calc(100% - var(--rd) * .068),#000 calc(100% - var(--rd) * .068 + 1px));mask:radial-gradient(closest-side,transparent calc(100% - var(--rd) * .068),#000 calc(100% - var(--rd) * .068 + 1px));box-shadow:0 calc(var(--rd) * .02) calc(var(--rd) * .05) #000a}
.dial.rd .rd-metal:after{content:'';position:absolute;inset:0;border-radius:50%;background:radial-gradient(closest-side,transparent calc(100% - var(--rd) * .068),#ffffff1f calc(100% - var(--rd) * .066),transparent calc(100% - var(--rd) * .055),transparent calc(100% - var(--rd) * .006),#ffffff4d calc(100% - var(--rd) * .003),transparent 100%)}
.dial.rd .rd-arc{inset:0;filter:drop-shadow(0 0 calc(var(--rd) * .008) #ff9a2a) drop-shadow(0 0 calc(var(--rd) * .03) #ff7a00cc) drop-shadow(0 0 calc(var(--rd) * .07) #ff6a0077);transition:opacity .45s ease}
.dial.rd .rd-arc>b{position:absolute;inset:0;border-radius:50%}
.dial.rd .rd-arc-fill{background:conic-gradient(from 228deg,#ff6200 0deg,#ff7a0a 40deg,#ff8f1c 95deg,#ffa333 140deg,#ffad3d 151.5deg,transparent 152deg);-webkit-mask:radial-gradient(closest-side,transparent calc(100% - var(--rd) * .069),#000 calc(100% - var(--rd) * .068 + 1px));mask:radial-gradient(closest-side,transparent calc(100% - var(--rd) * .069),#000 calc(100% - var(--rd) * .068 + 1px))}
.dial.rd .rd-arc-edge{background:conic-gradient(from 228deg,#ffb04d 0deg,#ffd27e 70deg,#ffe2a6 151deg,transparent 152deg);-webkit-mask:radial-gradient(closest-side,transparent calc(100% - var(--rd) * .069),#000 calc(100% - var(--rd) * .056),#000 calc(100% - var(--rd) * .047),transparent calc(100% - var(--rd) * .034));mask:radial-gradient(closest-side,transparent calc(100% - var(--rd) * .069),#000 calc(100% - var(--rd) * .056),#000 calc(100% - var(--rd) * .047),transparent calc(100% - var(--rd) * .034));opacity:.9}
.dial.rd.rd-off .rd-arc{opacity:0}
.dial.rd .rd-groove{inset:6.5%;background:#06080b;box-shadow:inset 0 0 calc(var(--rd) * .012) #000}
.dial.rd .rd-face{inset:7.2%;background:linear-gradient(218deg,#33373d 0%,#2a2e34 24%,#1d2025 41%,#141619 41.4%,#101215 62%,#0b0d10 100%);box-shadow:0 0 0 calc(var(--rd) * .003) #7d8791,0 0 0 calc(var(--rd) * .006) #12161a,inset 0 0 calc(var(--rd) * .06) #000,inset 0 calc(var(--rd) * .006) calc(var(--rd) * .01) #ffffff14}
ha-card.sh-theme-light .dial.rd .rd-metal{background:conic-gradient(from 0deg,#f7f9fb 0deg,#d4dade 45deg,#a7b0b8 100deg,#c8ced3 150deg,#9aa3ab 200deg,#bfc6cc 260deg,#e9edf0 320deg,#f7f9fb 360deg);box-shadow:0 calc(var(--rd) * .02) calc(var(--rd) * .05) #64748b66}
ha-card.sh-theme-light .dial.rd .rd-groove{background:#2a3037}
ha-card .center.group-climate .dial.rd .dial-content{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;display:block!important;padding:0!important;z-index:3!important;pointer-events:none}
/* Power schedule line: bulb + label, green time pill. */
ha-card .center.group-climate .dial.rd .power-times{--pt-d:var(--rd);position:absolute!important;z-index:4!important;top:15.2%!important;left:50%!important;transform:translateX(-50%)!important;max-width:70%;display:flex!important;flex-direction:column;align-items:center;gap:calc(var(--rd) * .012)!important;text-shadow:none!important}
ha-card .center.group-climate .dial.rd .power-times .pt-label{height:calc(var(--rd) * .06);gap:calc(var(--rd) * .022)!important;font:500 calc(var(--rd) * .048)/1 Arial,Helvetica,sans-serif!important;letter-spacing:.02em!important;color:#d9dee4!important}
ha-card .center.group-climate .dial.rd .power-times .pt-label svg{width:calc(var(--rd) * .056)!important;height:calc(var(--rd) * .056)!important;stroke-width:1.8!important;filter:drop-shadow(0 0 calc(var(--rd) * .008) currentColor)}
ha-card .center.group-climate .dial.rd .power-times .pt-time{display:inline-flex!important;align-items:center;gap:calc(var(--rd) * .018);box-sizing:border-box;height:calc(var(--rd) * .088);padding:0 calc(var(--rd) * .04)!important;border-radius:999px!important;font:600 calc(var(--rd) * .064)/1 Arial,Helvetica,sans-serif!important;letter-spacing:.01em!important}
ha-card .center.group-climate .dial.rd .power-times .pt-clock{width:calc(var(--rd) * .044);height:calc(var(--rd) * .044);fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round;flex:none}
ha-card .center.group-climate .dial.rd .power-times .pt-at{display:none}
ha-card .center.group-climate .dial.rd .power-times.pt-on .pt-label svg{color:#4ade80!important}
ha-card .center.group-climate .dial.rd .power-times.pt-on .pt-time{color:#c6f6d5!important;background:linear-gradient(180deg,#0f4a26e6,#0a3019e6)!important;box-shadow:inset 0 0 0 calc(var(--rd) * .0045) #2fd36b,0 0 calc(var(--rd) * .025) #22c55e88,inset 0 0 calc(var(--rd) * .02) #22c55e55!important}
ha-card .center.group-climate .dial.rd .power-times.pt-on .pt-clock{color:#7ef0a6}
ha-card .center.group-climate .dial.rd .power-times.pt-off .pt-label svg{color:#fbbf24!important}
ha-card .center.group-climate .dial.rd .power-times.pt-off .pt-time{color:#fde68a!important;background:linear-gradient(180deg,#4a3a0fe6,#30250ae6)!important;box-shadow:inset 0 0 0 calc(var(--rd) * .0045) #f5b82e,0 0 calc(var(--rd) * .025) #f59e0b88,inset 0 0 calc(var(--rd) * .02) #f59e0b55!important}
/* Room temperature: large 7-segment digits, smaller decimal, small degree mark at the baseline. */
ha-card .center.group-climate .dial.rd .temp{position:absolute!important;left:50%!important;top:50%!important;transform:translate(calc(-50% + var(--rd) * .035),-50%)!important;margin:0!important;display:flex!important;align-items:flex-end;white-space:nowrap;font-family:'7segment',monospace!important;font-weight:normal!important;font-size:calc(var(--rd) * .385)!important;line-height:1!important;letter-spacing:0!important;color:#fbfcfd!important;-webkit-text-stroke:.022em #fbfcfd;text-shadow:0 0 calc(var(--rd) * .012) #ffffff59,0 calc(var(--rd) * .004) calc(var(--rd) * .01) #000!important}
ha-card .center.group-climate .dial.rd .temp .temp-int{letter-spacing:.02em!important}
ha-card .center.group-climate .dial.rd .temp .temp-dec{font-size:.6em!important;letter-spacing:0!important;margin-left:-.06em}
ha-card .center.group-climate .dial.rd .temp .temp-unit{display:inline-block!important;width:calc(var(--rd) * .086)!important;height:calc(var(--rd) * .078)!important;font-size:0!important;line-height:0!important;color:transparent!important;margin:0 0 calc(var(--rd) * .006) calc(var(--rd) * .03)!important;vertical-align:baseline!important;background:#fbfcfd;-webkit-mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 40'%3E%3Cpath d='M0 0h13v13H0z M4.3 4.3v4.4h4.4V4.3z' fill-rule='evenodd'/%3E%3Cpath d='M18.5 0h25l-5 6h-15z M16 2.2l5.5 5.3v10.3L16 20z M16 20l5.5 2.2v10.3L16 37.8z M23.5 34h15l5 6h-25z'/%3E%3C/svg%3E") center/contain no-repeat;mask:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 44 40'%3E%3Cpath d='M0 0h13v13H0z M4.3 4.3v4.4h4.4V4.3z' fill-rule='evenodd'/%3E%3Cpath d='M18.5 0h25l-5 6h-15z M16 2.2l5.5 5.3v10.3L16 20z M16 20l5.5 2.2v10.3L16 37.8z M23.5 34h15l5 6h-25z'/%3E%3C/svg%3E") center/contain no-repeat;filter:drop-shadow(0 0 calc(var(--rd) * .006) #ffffff66)}
ha-card .center.group-climate .dial.rd .temp .sh-dots{height:auto}
/* Target temperature between the two round buttons. */
ha-card .center.group-climate .dial.rd .target{position:absolute!important;left:0!important;right:0!important;top:80%!important;bottom:auto!important;transform:translateY(-50%)!important;margin:0!important;text-align:center!important;line-height:1!important}
ha-card .center.group-climate .dial.rd .target strong{display:inline-block!important;margin:0!important;font-family:'7segment',monospace!important;font-weight:normal!important;font-size:calc(var(--rd) * .165)!important;line-height:1!important;letter-spacing:.04em!important;color:#f7f9fb!important;-webkit-text-stroke:.022em #f7f9fb;text-shadow:0 0 calc(var(--rd) * .01) #ffffff4d!important}
ha-card .center.group-climate .dial.rd .target .target-dec{font-size:1em!important;letter-spacing:.04em!important}
ha-card .center.group-climate .dial.rd .target .target-unit{font:400 calc(var(--target-unit-size,.25) * 1.6em)/1 Arial,Helvetica,sans-serif!important;margin-left:var(--target-unit-gap,4px)!important;vertical-align:top!important;letter-spacing:0!important}
/* −/+ buttons: dark disc, orange ring and glow. */
ha-card .center.group-climate .dial.rd .adjust{position:absolute!important;left:0!important;right:0!important;top:80%!important;bottom:auto!important;width:auto!important;height:0!important;margin:0!important;padding:0!important;transform:none!important;display:block!important;z-index:6!important}
ha-card .center.group-climate .dial.rd .adjust button{position:absolute!important;top:0!important;left:50%;width:calc(var(--rd) * .164)!important;height:calc(var(--rd) * .164)!important;min-width:0!important;min-height:0!important;margin:0!important;padding:0!important;transform:translate(-50%,-50%)!important;border-radius:50%!important;border:calc(var(--rd) * .007) solid #ff9b22!important;background:radial-gradient(circle at 50% 35%,#2e2925 0%,#1b1714 55%,#0e0b09 100%)!important;box-shadow:0 0 calc(var(--rd) * .012) #ffa02e,0 0 calc(var(--rd) * .04) #ff7a00aa,0 calc(var(--rd) * .01) calc(var(--rd) * .02) #000c,inset 0 0 calc(var(--rd) * .02) #ff8a0040,inset 0 calc(var(--rd) * .006) calc(var(--rd) * .008) #ffffff1a!important;color:#fff!important;font-size:0!important;display:flex!important;align-items:center;justify-content:center;cursor:pointer;pointer-events:auto;transition:filter .2s ease,transform .15s ease!important}
ha-card .center.group-climate .dial.rd .adjust button:first-child{left:calc(50% - var(--rd) * .287)!important}
ha-card .center.group-climate .dial.rd .adjust button:last-child{left:calc(50% + var(--rd) * .287)!important}
ha-card .center.group-climate .dial.rd .adjust button svg{width:52%;height:52%;fill:none;stroke:#fff;stroke-width:2.7;stroke-linecap:round;filter:drop-shadow(0 0 calc(var(--rd) * .006) #ffffff66)}
ha-card .center.group-climate .dial.rd .adjust button:hover{filter:brightness(1.18)}
ha-card .center.group-climate .dial.rd .adjust button:active{transform:translate(-50%,-50%) scale(.95)!important}
ha-card .center.group-climate .dial.rd .adjust button:focus-visible{outline:2px solid #fff;outline-offset:3px}
/* 0.5.1: reference gradient on the round buttons. */
ha-card .center.group-climate .dial.rd .adjust button{background:radial-gradient(circle at 34% 26%,#6a5c55 0%,#463b36 24%,#2b2421 52%,#181314 78%,#0f0b0c 100%)!important;box-shadow:0 0 calc(var(--rd) * .01) #ffa02e,0 0 calc(var(--rd) * .035) #ff7a0099,0 calc(var(--rd) * .01) calc(var(--rd) * .02) #000c,inset 0 calc(var(--rd) * .008) calc(var(--rd) * .012) #ffffff2e,inset 0 calc(var(--rd) * -.012) calc(var(--rd) * .02) #0009!important}
ha-card .center.group-climate .dial.rd .adjust button svg{stroke-width:2.3}
/* 0.5.1: editor position/size for every element inside the dial, relative to the reference defaults. */
ha-card .center.group-climate .dial.rd .temp{transform:translate(calc(-50% + var(--rd) * .035 + var(--room-x,0) * var(--rd) / 100),calc(-50% + (var(--room-y,-9.5) + 9.5) * var(--rd) / 100)) scale(calc(var(--room-s,.95) / .95))!important}
ha-card .center.group-climate .dial.rd .temp .temp-int{letter-spacing:calc(.07em + var(--room-letter-spacing,3.5px) - 3.5px)!important}
ha-card .center.group-climate .dial.rd .temp .temp-dec{font-size:calc(var(--room-decimal-size,.66) * 1em)!important}
ha-card .center.group-climate .dial.rd .temp .temp-unit{transform:scale(calc(var(--room-unit-size,.95) / .95));transform-origin:left bottom}
ha-card .center.group-climate .dial.rd .target{transform:translateY(-50%) translate(calc(var(--target-x,0) * var(--rd) / 100),calc((var(--target-y,23.5) - 23.5) * var(--rd) / 100)) scale(calc(var(--target-s,2.01) / 2.01))!important}
ha-card .center.group-climate .dial.rd .target strong{letter-spacing:calc(.08em + var(--target-letter-spacing,2px) - 2px)!important}
ha-card .center.group-climate .dial.rd .target .target-dec{font-size:calc(var(--target-decimal-size,.85) / .85 * 1em)!important}
ha-card .center.group-climate .dial.rd .adjust{transform:translate(calc(var(--adjust-x,0) * var(--rd) / 100),calc((var(--adjust-y,-22.5) + 22.5) * var(--rd) / 100)) scale(calc(var(--adjust-s,.38) / .38))!important}
ha-card .center.group-climate .dial.rd .adjust button{width:calc(var(--rd) * .164 * var(--adjust-btn-k,1))!important;height:calc(var(--rd) * .164 * var(--adjust-btn-k,1))!important}
ha-card .center.group-climate .dial.rd .adjust button:first-child{left:calc(50% - var(--rd) * .287 * var(--adjust-gap-k,1))!important}
ha-card .center.group-climate .dial.rd .adjust button:last-child{left:calc(50% + var(--rd) * .287 * var(--adjust-gap-k,1))!important}
ha-card .center.group-climate .dial.rd .adjust button svg{width:calc(62% * var(--adjust-icon-k,1));height:calc(62% * var(--adjust-icon-k,1))}
ha-card .center.group-climate .dial.rd .power-times{transform:translateX(-50%) translate(calc(var(--power-x,0) * var(--rd) / 100),calc(var(--power-y,0) * var(--rd) / 100)) scale(var(--power-s,1))!important;transform-origin:top center}
/* Landscape placement: diameter ≈ 45 % of the card width, centred at 41 % of its height. Editor offsets still apply relative to the defaults. */
@media (min-width:781px) and (orientation:landscape){
  ha-card.sh-theme-dark,ha-card.sh-theme-light{--dial-size:min(44.9cqw,73.5cqh)}
  ha-card .screen-grid>.center.group-climate{transform:translate(-50%,-50%) translate(calc(var(--climate-x,0) * 1cqw),calc((var(--climate-y,-17) + 17) * 1cqh)) scale(calc(var(--climate-s,2.44) / 2.44))!important}
  ha-card .center.group-climate .dial.rd{transform:translate(calc(var(--dial-x,0) * 1cqw),calc((var(--dial-y,-20) + 20) * 1cqh + var(--rd-shift-y,-7.7cqh))) scale(calc(var(--dial-s,.62) / .62))!important}
}
@media (prefers-reduced-motion:reduce){.dial.rd .rd-arc,ha-card .center.group-climate .dial.rd .adjust button{transition:none!important}}

</style><style data-reference-left>
/* Stage D4: left column — HEAT, outdoor temperature, wind, precipitation and the status/theme row.
   Left edge aligned with the bottom panel; the right edge is drawn by _layoutLeft as an arc concentric with the dial. */
ha-card .group-header>.brand{visibility:hidden!important;pointer-events:none!important}
ha-card .screen-grid>.lb-placeholder{visibility:hidden!important}
.lb-col{position:absolute;z-index:3;left:calc(2.35cqw + var(--panel-x,0) * 1cqw);top:8.2cqh;bottom:calc(23.9cqh + var(--panel-h,0) * 1cqh);width:calc(var(--lb-w,28.6) * 1cqw);display:flex;flex-direction:column;gap:calc(var(--lb-sp,1.15) * 1cqh);transform:translate(calc(var(--left-x,0) * 1cqw),calc(var(--left-y,0) * 1cqh)) scale(var(--left-s,1));transform-origin:top left;font-family:Roboto,'Segoe UI',Arial,Helvetica,sans-serif;letter-spacing:0;pointer-events:none}
.lb{position:relative;flex:var(--lb-h,100) 1 0;min-height:0;pointer-events:auto}
.lb-glass{position:absolute;inset:0;border-radius:calc(var(--lb-r,1.8) * 1cqw)}
.lb:not(.lb-shaped) .lb-glass{border:1px solid var(--lb-line,#ffffff33);box-sizing:border-box}
.lb.lb-shaped .lb-glass{border-radius:0}
.lb-edge{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible;pointer-events:none;z-index:0}
.lb-edge .lb-line{fill:none;stroke-width:1.2}
.lb-edge .lb-sh{fill:var(--lb-shadow,#0009)}
.lb-glass{z-index:0}.lb-edge{z-index:1}
.lb-in{position:absolute;inset:0;z-index:2;display:flex;align-items:center;gap:1.05cqw;padding:0 1cqw 0 .95cqw;box-sizing:border-box;min-width:0;transform:translate(calc(var(--lb-x,0) * 1cqw),calc(var(--lb-y,0) * 1cqh)) scale(var(--lb-s,1));transform-origin:left center}
/* HEAT block */
.lb-tile{position:relative;flex:0 0 auto;width:6.1cqw;height:min(7.3cqw,calc(100% - 2.2cqh));border-radius:1.5cqw;display:flex;align-items:center;justify-content:center;box-sizing:border-box}
.lb-flame{width:76%;height:auto;max-height:88%;overflow:visible;filter:drop-shadow(0 0 .55cqw #ff6a1a8c)}
.lb-brand{min-width:0;display:flex;flex-direction:column;justify-content:center;padding-left:.15cqw}
.lb-brand b{display:block;font-size:2.9cqw;line-height:1;font-weight:600;letter-spacing:.015em;white-space:nowrap}
.lb-brand small{display:block;margin-top:1.55cqh;font-size:1.56cqw;line-height:1;font-weight:400;letter-spacing:.01em;white-space:nowrap}
.lb-power{position:absolute;left:18.2cqw;top:2.6cqh}
.lb-power>span{align-items:flex-start!important;gap:.65cqw!important}
.lb-power svg.pw-svg{width:3.05cqw!important;height:3.55cqw!important;stroke-width:2!important}
.lb-power .pw-warn{width:1.75cqw;height:1.75cqw;margin-top:.9cqh;fill:none;stroke:#ef3340;stroke-width:2;stroke-linejoin:round;stroke-linecap:round;color:#ef3340;filter:drop-shadow(0 0 3px #ef334088)}
/* metric blocks */
.lb-well{flex:0 0 auto;width:4.75cqw;height:4.75cqw;border-radius:50%;display:flex;align-items:center;justify-content:center;box-sizing:border-box}
.lb-ico{width:62%;height:62%;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;overflow:visible}
.lb-txt{min-width:0;display:flex;flex-direction:column;gap:1.25cqh;padding-left:.1cqw}
.lb-txt label{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;font-size:1.33cqw;line-height:1.12;font-weight:400;white-space:normal;overflow:hidden;overflow-wrap:anywhere}
.lb-txt strong{display:block;font-size:2.8cqw;line-height:1;font-weight:700;white-space:nowrap}
.lb-txt em{font-style:normal;font-weight:400;font-size:.63em;margin-left:.12em}
.lb-rain .lb-txt strong{font-size:1.85cqw}
.lb-txt .sh-dots i{width:.5cqw;height:.5cqw}
/* status / theme row */
.lb-status .lb-in{padding-left:1.75cqw}
ha-card .lb-col .sh-status{position:static!important;display:flex;align-items:center;gap:2.05cqw!important}
ha-card .lb-col .sh-status .sh-status-icon svg{width:3.35cqw!important;height:3.35cqw!important;stroke-width:1.9!important}
ha-card .lb-col .sh-status .sh-theme-toggle{width:3.35cqw;height:3.35cqw;padding:0;border:0;border-radius:50%;background:none;box-shadow:none;cursor:pointer}
ha-card .lb-col .sh-status .sh-theme-toggle svg{width:100%;height:100%;stroke-width:1.7}
ha-card .lb-col .sh-status .sh-theme-toggle:hover,ha-card .lb-col .sh-status .sh-theme-toggle:focus-visible{background:none;box-shadow:0 0 0 2px #ff941855;transform:scale(1.06)}
/* dark */
ha-card.sh-theme-dark .lb-col{--lb-line:#ffffff33;--lb-shadow:#000a}
ha-card.sh-theme-dark .lb-glass{background:linear-gradient(160deg,#ffffff1d 0%,#ffffff0b 42%,#060c126b 100%)}
ha-card.sh-theme-dark .lb-s0{stop-color:#fff;stop-opacity:.34}ha-card.sh-theme-dark .lb-s1{stop-color:#fff;stop-opacity:.07}
ha-card.sh-theme-dark .lb-tile{background:radial-gradient(circle at 50% 62%,#ff6a1a2e 0%,transparent 62%),linear-gradient(150deg,#3b4046 0%,#252a30 45%,#15191d 100%);border:1px solid #ffffff26;box-shadow:inset 0 1px #ffffff2e,inset 0 -6px 12px #0006,0 5px 12px #0008}
ha-card.sh-theme-dark .lb-brand b{color:#f3f5f7}ha-card.sh-theme-dark .lb-brand small{color:#eba43c}
ha-card.sh-theme-dark .lb-well{color:#dde3e9;background:radial-gradient(circle at 50% 30%,#2c353d 0%,#182027 60%,#11171c 100%);box-shadow:0 0 0 1px #ffffff17,inset 0 1px 1px #ffffff21,inset 0 -3px 6px #0009,0 2px 5px #0006}
ha-card.sh-theme-dark .lb-rain .lb-well{color:#e8c56c}
ha-card.sh-theme-dark .lb-txt label{color:#d6dce2}ha-card.sh-theme-dark .lb-txt strong{color:#f7f9fa}ha-card.sh-theme-dark .lb-txt em{color:#e9edf0}
ha-card.sh-theme-dark .lb-col .sh-status .sh-theme-toggle{color:#c3ccd4}
/* light */
ha-card.sh-theme-light .lb-col{--lb-line:#ffffffee;--lb-shadow:#5a6a7d55}
ha-card.sh-theme-light .lb-glass{background:linear-gradient(160deg,#ffffffd6 0%,#ffffff9e 50%,#eef2f5a8 100%)}
ha-card.sh-theme-light .lb-s0{stop-color:#fff;stop-opacity:1}ha-card.sh-theme-light .lb-s1{stop-color:#c3ccd6;stop-opacity:.75}
ha-card.sh-theme-light .lb-tile{background:radial-gradient(circle at 50% 62%,#ff7a1a1c 0%,transparent 62%),linear-gradient(150deg,#ffffff 0%,#f1f4f6 55%,#dfe5ea 100%);border:1px solid #ffffff;box-shadow:inset 0 1px #fff,inset 0 -5px 10px #b8c3cd55,0 5px 12px #64748b45}
ha-card.sh-theme-light .lb-brand b{color:#1b232c}ha-card.sh-theme-light .lb-brand small{color:#f3961c}
ha-card.sh-theme-light .lb-well{color:#18222c;background:radial-gradient(circle at 50% 30%,#ffffff 0%,#f2f5f7 65%,#e3e8ec 100%);box-shadow:0 0 0 1px #ffffffd9,inset 0 1px #fff,inset 0 -3px 6px #b9c4ce66,0 2px 6px #64748b33}
ha-card.sh-theme-light .lb-txt label{color:#26303a}ha-card.sh-theme-light .lb-txt strong{color:#131b23}ha-card.sh-theme-light .lb-txt em{color:#1f2933}
ha-card.sh-theme-light .lb-col .sh-status .sh-theme-toggle{color:#3c4b5a}
</style><style data-reference-right>
/* Stage D5: right column — clock/date/signal, room humidity, connection scheme and a spare block.
   Right edge aligned with the bottom panel; the left edge is drawn by _layoutRight as an arc concentric with the dial. */
ha-card .group-header>.clock,ha-card .group-header>.signal{visibility:hidden!important;pointer-events:none!important}
ha-card .screen-grid>.rb-placeholder{visibility:hidden!important}
.rb-col{position:absolute;z-index:3;right:calc(2.4cqw - var(--panel-x,0) * 1cqw);top:6.1cqh;bottom:calc(25.8cqh + var(--panel-h,0) * 1cqh);width:calc(var(--rb-w,28.6) * 1cqw);display:flex;flex-direction:column;gap:calc(var(--rb-sp,1.9) * 1cqh);transform:translate(calc(var(--right-x,0) * 1cqw),calc(var(--right-y,0) * 1cqh)) scale(var(--right-s,1));transform-origin:top right;font-family:Roboto,'Segoe UI',Arial,Helvetica,sans-serif;letter-spacing:0;pointer-events:none}
.rb>.lb-in{display:block;padding:0;gap:0;transform-origin:right center}
/* 1 · clock, date, signal */
.rb.rb-clock .lb-in{display:flex;flex-direction:column;align-items:flex-end;justify-content:center;padding:1.1cqw 2.05cqw 0 0}
.rb-clock-row{display:flex;align-items:flex-end;gap:1.6cqw;line-height:1}
.rb-time{display:block;font-family:'7segment',monospace;font-weight:400;font-size:5.95cqw;line-height:.8;letter-spacing:.27cqw;margin-right:-.27cqw;-webkit-text-stroke:.11cqw currentColor;paint-order:stroke fill;white-space:nowrap}
.rb-signal{display:flex;align-items:flex-end;gap:.4cqw;height:3.4cqw;margin-bottom:-.12cqw}
.rb-signal i{display:block;width:.75cqw;border-radius:.2cqw .2cqw .1cqw .1cqw;background:#7d8894;opacity:.28}
.rb-signal i:nth-child(1){height:30%}.rb-signal i:nth-child(2){height:53%}.rb-signal i:nth-child(3){height:76%}.rb-signal i:nth-child(4){height:100%}
.rb-signal i.on{opacity:1;background:linear-gradient(180deg,color-mix(in srgb,var(--sig,#18c95a) 78%,#fff) 0%,var(--sig,#18c95a) 45%,color-mix(in srgb,var(--sig,#18c95a) 82%,#000) 100%);box-shadow:0 0 .45cqw color-mix(in srgb,var(--sig,#18c95a) 55%,transparent)}
.rb-date{display:block;margin-top:.7cqw;font-size:1.82cqw;line-height:1;font-weight:500;white-space:nowrap}
/* 2 · humidity */
.rb.rb-humidity .lb-in{display:flex;align-items:center;justify-content:space-between;padding:0 1.95cqw 0 calc(var(--rb-inset,0px) + 1.55cqw)}
.rb-humidity .rb-well{flex:0 0 auto;display:flex;align-items:center;justify-content:center;margin-top:0}
.rb-drop{width:2.93cqw;height:auto;overflow:visible;filter:drop-shadow(0 0 .35cqw #ff9a1a70)}
.rb-htxt{min-width:0;flex:1 1 auto;display:flex;flex-direction:column;align-items:flex-end;text-align:right;padding:1.87cqw 0 0 .8cqw}
.rb-htxt label,.rb-scheme-title,.rb-clabel{overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.rb-htxt label{font-size:1.44cqw;line-height:1.12;font-weight:500;text-transform:uppercase;white-space:normal}
.rb-htxt strong.humidity-value{display:flex;align-items:baseline;margin-top:.45cqw;font-size:3.55cqw;line-height:1;font-weight:500;white-space:nowrap}
ha-card .rb-col .humidity-value span,ha-card .rb-col .humidity-value em{transform:none!important;margin:0!important;display:inline}ha-card .rb-col .humidity-value em.humidity-unit{margin-left:.95cqw!important}
.rb-htxt .humidity-unit{font-style:normal;font-weight:400;font-size:.55em;margin-left:.95cqw!important}
.rb-htxt .sh-dots i{width:.5cqw;height:.5cqw}
/* 3 · connection scheme */
.rb.rb-scheme .lb-in{display:block}
.rb-scheme-title{position:absolute;top:1.45cqw;right:10.65cqw;transform:translateX(50%);width:max-content;max-width:calc(100% - var(--rb-inset,0px) - 2cqw);font-size:1.53cqw;line-height:1.12;font-weight:400;text-transform:uppercase;text-align:center;white-space:normal;letter-spacing:0}
.rb-contacts{position:absolute;inset:0}
ha-card .rb-col .rb-contact.scheme-card{position:absolute;top:5.15cqw;width:12cqw;padding:0;margin:0;display:flex;flex-direction:column;align-items:center;background:none;border:0;box-shadow:none;transform:translateX(50%);cursor:pointer;-webkit-tap-highlight-color:transparent}
ha-card .rb-col .rb-contact[data-scheme-toggle="1"]{right:17.83cqw}
ha-card .rb-col .rb-contact[data-scheme-toggle="2"]{right:6.05cqw}
ha-card .rb-col .rb-single .rb-contact.scheme-card{right:11.9cqw!important}
ha-card .rb-col .rb-contact.scheme-card:hover{transform:translateX(50%) translateY(-1px)}
.rb-ring{position:relative;display:flex;align-items:center;justify-content:center;width:7.85cqw;height:7.85cqw;border-radius:50%;box-sizing:border-box;transition:box-shadow .25s ease}
.rb-cico{width:58%;height:58%;overflow:visible}
ha-card .rb-col .rb-alert.scheme-alert-btn{position:absolute;left:auto;top:auto;right:-1.4cqw;bottom:auto;margin:0;transform:none;top:-.52cqw;width:2.95cqw;height:2.95cqw;min-width:0;padding:0;border-radius:50%;display:flex;align-items:center;justify-content:center;font:700 1.85cqw/1 Roboto,Arial,sans-serif;color:#fff;background:radial-gradient(circle at 42% 34%,#ff5b5b 0%,#f2202a 45%,#d0101a 100%);border:.27cqw solid #fff;box-shadow:0 .2cqw .5cqw #0005,inset 0 -.2cqw .35cqw #8a000a55;cursor:pointer;animation:none;z-index:2}
ha-card .rb-col .rb-clabel.scheme-label{display:-webkit-box;margin-top:.25cqw;font-size:1.23cqw;line-height:1.27;font-weight:500;letter-spacing:0;text-transform:uppercase;text-align:center;text-shadow:none;white-space:normal;max-width:12cqw}
ha-card .rb-col .rb-clabel small{display:inline;font-size:1em;font-weight:inherit;opacity:1;letter-spacing:0}
/* 4 · spare block */
.rb.rb-extra .lb-in{display:flex;align-items:center;justify-content:flex-end;padding:0 1.95cqw 0 calc(var(--rb-inset,0px) + 1.55cqw)}
/* dark */
ha-card.sh-theme-dark .rb-col{--lb-line:#ffffff33;--lb-shadow:#000a}
ha-card.sh-theme-dark .rb-time{color:#f4f7fa;text-shadow:0 0 .5cqw #ffffff59,0 0 .15cqw #ffffff80}
ha-card.sh-theme-dark .rb-date{color:#eef2f5}
ha-card.sh-theme-dark .rb-htxt label{color:#e7ecf0}ha-card.sh-theme-dark .rb-htxt strong{color:#f7f9fa}ha-card.sh-theme-dark .rb-htxt .humidity-unit{color:#eaeef1}
ha-card.sh-theme-dark .rb-scheme-title{color:#e6ebef}
ha-card.sh-theme-dark .rb-col .rb-clabel.scheme-label{color:#dde3e8}
ha-card.sh-theme-dark .rb-ring{color:#d3dae0;background:radial-gradient(circle at 38% 28%,#3a444e 0%,#232b33 48%,#151b21 100%);box-shadow:0 0 0 .3cqw #59636d,0 0 0 .36cqw #8d97a133,inset 0 .12cqw .1cqw #ffffff2e,inset 0 -.5cqw .9cqw #0009,0 .45cqw 1cqw #000b}
ha-card.sh-theme-dark .rb-col .rb-contact.active .rb-ring{color:#ffb052;box-shadow:0 0 0 .3cqw #ff9418,0 0 1.2cqw #ff9418aa,inset 0 .12cqw .1cqw #ffffff2e,inset 0 -.5cqw .9cqw #0009,0 .45cqw 1cqw #000b}
ha-card.sh-theme-dark .rb-col .rb-alert.scheme-alert-btn{border-color:#f1f3f5}
/* light */
ha-card.sh-theme-light .rb-col{--lb-line:#ffffffee;--lb-shadow:#5a6a7d55}
ha-card.sh-theme-light .rb-time{color:#1b222a}
ha-card.sh-theme-light .rb-date{color:#1d252d}
ha-card.sh-theme-light .rb-htxt label{color:#1f2831}ha-card.sh-theme-light .rb-htxt strong{color:#11181f}ha-card.sh-theme-light .rb-htxt .humidity-unit{color:#1b232b}
ha-card.sh-theme-light .rb-scheme-title{color:#1f2831}
ha-card.sh-theme-light .rb-col .rb-clabel.scheme-label{color:#1d262f}
ha-card.sh-theme-light .rb-ring{color:#18222d;background:linear-gradient(160deg,#ececf1 0%,#dcdce3 50%,#cdced7 100%);box-shadow:0 0 0 .3cqw #fdfdfe,0 0 0 .38cqw #c9ccd655,inset 0 .15cqw .3cqw #ffffffcc,inset 0 -.45cqw .8cqw #a7abb966,0 .5cqw 1.1cqw #7d869455,0 .9cqw .9cqw -.4cqw #ffb36a40}
ha-card.sh-theme-light .rb-col .rb-contact.active .rb-ring{box-shadow:0 0 0 .3cqw #ff9418,0 0 1.2cqw #ff941888,inset 0 .15cqw .3cqw #ffffffcc,inset 0 -.45cqw .8cqw #a7abb966,0 .5cqw 1.1cqw #7d869455}
@media (prefers-reduced-motion:reduce){.rb-ring{transition:none}}
/* ===== D6: reference polish ===== */
/* Fixed design canvas (landscape): the card is laid out at 1280 px and scaled, so preview = dashboard. */
@media (min-width:781px) and (orientation:landscape){
  ha-card.sh-theme-dark .device,ha-card.sh-theme-light .device{position:absolute!important;left:0!important;top:0!important;inset:auto!important;width:1280px!important;height:calc(1280px / var(--card-ratio,1.64))!important;transform:scale(var(--sh-k,1))!important;transform-origin:0 0!important}
}
/* Theme switch is instant: no long colour/shadow transitions over the whole tree. */
ha-card,.device,.screen,.brand,.clock,.metric,.scheme,.control-panel,.button,.scheme-icon,.dial .temp,.dial .target strong{transition:none!important}
/* Theme toggle: no grey tap square, no focus ring. */
ha-card .sh-status .sh-theme-toggle,ha-card .lb-col .sh-status .sh-theme-toggle{-webkit-appearance:none;appearance:none;background:none!important;border:0!important;box-shadow:none!important;outline:none!important;-webkit-tap-highlight-color:transparent;transition:transform .15s ease!important;user-select:none;-webkit-user-select:none}
ha-card .lb-col .sh-status .sh-theme-toggle:hover,ha-card .lb-col .sh-status .sh-theme-toggle:focus,ha-card .lb-col .sh-status .sh-theme-toggle:focus-visible,ha-card .lb-col .sh-status .sh-theme-toggle:active{background:none!important;box-shadow:none!important;outline:none!important}
ha-card .lb-col .sh-status .sh-theme-toggle:active{transform:scale(.94)}
ha-card [role=button],ha-card button{-webkit-tap-highlight-color:transparent}
/* Columns: width + height (no scale in the editor). */
ha-card .lb-col{bottom:auto!important;height:calc((var(--lb-hh,67.9) - var(--panel-h,0)) * 1cqh)}
ha-card .rb-col{bottom:auto!important;height:calc((var(--rb-hh,68.1) - var(--panel-h,0)) * 1cqh)}
/* Titles wrap to two lines instead of leaving the block; text keeps clear of the arc edge. */
ha-card .lb-col .lb:not(.lb-status)>.lb-in{padding-right:calc(var(--lb-cut,0px) + .9cqw)}
ha-card .lb-col .lb-txt{flex:1 1 auto;min-width:0}
ha-card .lb-col .lb-txt label{font-size:calc(1.33cqw * var(--lb-ts,1));line-height:1.12}
ha-card .lb-col .lb-txt strong{font-size:calc(2.8cqw * var(--lb-vs,1));white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
ha-card .lb-col .lb-rain .lb-txt strong{font-size:calc(1.85cqw * var(--lb-vs,1))}
ha-card .lb-col .lb-brand{flex:1 1 auto;min-width:0;max-width:calc(100% - 7cqw)}
ha-card .lb-col .lb-heat .lb-brand{padding-right:calc(var(--lb-cut,0px) * .2)}
ha-card .lb-col .lb-brand b{font-size:calc(2.9cqw * var(--lb-ts,1));white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;line-height:1.05}
ha-card .lb-col .lb-brand small{font-size:calc(1.56cqw * var(--lb-vs,1));white-space:normal;overflow-wrap:anywhere;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;line-height:1.12}
ha-card .rb-col .rb-time{font-size:calc(5.95cqw * var(--lb-vs,1))}
ha-card .rb-col .rb-signal{height:calc(3.4cqw * var(--lb-vs,1))}
ha-card .rb-col .rb-date{font-size:calc(1.82cqw * var(--lb-ts,1));white-space:normal;text-align:right;max-width:calc(100% - var(--rb-cut,0px) - 2cqw);display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;line-height:1.1}
ha-card .rb-col .rb.rb-humidity .lb-in{padding-left:calc(var(--rb-cut,0px) + 1.2cqw)}
ha-card .rb-col .rb-htxt label{font-size:calc(1.44cqw * var(--lb-ts,1))}
ha-card .rb-col .rb-htxt strong.humidity-value{font-size:calc(3.55cqw * var(--lb-vs,1))}
ha-card .rb-col .rb-scheme-title{font-size:calc(1.53cqw * var(--lb-ts,1));max-width:calc(100% - var(--rb-cut,0px) - 2.4cqw)}
ha-card .rb-col .rb-clabel.scheme-label{font-size:calc(1.23cqw * var(--lb-vs,1))}
/* Glass blocks: one clean edge and a soft, short shadow (no doubled contour). */
.lb-edge .lb-line{stroke-width:1}
ha-card.sh-theme-dark .lb-col,ha-card.sh-theme-dark .rb-col{--lb-shadow:#00000059}
ha-card.sh-theme-dark .lb-glass{background:linear-gradient(165deg,#ffffff17 0%,#ffffff0c 38%,#ffffff07 70%,#0a131b40 100%)}
ha-card.sh-theme-dark .lb-s0{stop-color:#fff;stop-opacity:.24}ha-card.sh-theme-dark .lb-s1{stop-color:#fff;stop-opacity:.1}
ha-card.sh-theme-light .lb-col,ha-card.sh-theme-light .rb-col{--lb-shadow:#5a6a7d2e}
ha-card.sh-theme-light .lb-s0{stop-color:#fff;stop-opacity:1}ha-card.sh-theme-light .lb-s1{stop-color:#fff;stop-opacity:.55}
ha-card.sh-theme-dark .lb-well{background:radial-gradient(circle at 50% 28%,#ffffff12 0%,#ffffff08 55%,#0000001a 100%);box-shadow:0 0 0 1px #ffffff14,inset 0 1px #ffffff1a,0 1px 3px #0004}
/* Bottom panel: corner radius and a working button gap. */
ha-card.sh-theme-dark .control-panel,ha-card.sh-theme-light .control-panel{border-radius:calc(var(--panel-r,3.5) * 1cqw)!important;grid-template-columns:repeat(5,auto)!important;justify-content:center!important;column-gap:calc(var(--panel-bgap,11.3) * 1cqw)!important}
/* Centre: °C sits on the digits' bottom line; the target digits get a dark halo to stay readable over the flame. */
ha-card .center.group-climate .dial.rd .temp .temp-unit{margin-bottom:calc(var(--rd) * var(--sh-unit-lift,.064))!important}
ha-card .center.group-climate .dial.rd .target strong{text-shadow:0 0 calc(var(--rd) * .006) #000,0 calc(var(--rd) * .004) calc(var(--rd) * .018) #000d,0 0 calc(var(--rd) * .045) #000a!important}
/* Editor preview: everything that costs GPU/CPU is switched off. */
:host(.sh-lite) *,:host(.sh-lite) *::before,:host(.sh-lite) *::after{animation:none!important;transition:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
:host(.sh-lite) .lb-edge .lb-sh,:host(.sh-lite) .dial-fx{display:none!important}
:host(.sh-lite) .sh-bg-img{filter:none!important}
:host(.sh-paused) *,:host(.sh-paused) *::before,:host(.sh-paused) *::after{animation-play-state:paused!important}
.sh-bg{contain:strict}
/* ===== 0.8.0: speed ===== */
/* Frosted panels sit on the already blurred background, so the live backdrop blur (recomputed on every scroll frame) is dropped. */
ha-card *,ha-card *::before,ha-card *::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
.modal-backdrop{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
ha-card [role=button],ha-card button,.modal button,.modal input{touch-action:manipulation}
/* ===== 0.8.0: phone layout (fixed 400 × 852 canvas, scaled to the card width) ===== */
ha-card .sh-time-input{width:100%;min-width:0;max-width:100%;box-sizing:border-box;}
:host(.sh-m) ha-card.sh-mobile{aspect-ratio:400/852!important;width:100%!important;height:auto!important;min-height:0!important;max-height:none!important}
:host(.sh-m) ha-card{--dial-size:332px!important}
:host(.sh-m) ha-card .device.shm{position:absolute!important;left:0!important;top:0!important;right:auto!important;bottom:auto!important;inset:auto!important;width:400px!important;height:852px!important;min-height:0!important;max-width:none!important;transform:scale(var(--sh-mk,1))!important;transform-origin:0 0!important;display:flex!important;flex-direction:column!important;gap:12px!important;padding:14px!important;box-sizing:border-box!important;z-index:1!important;container-type:size}
:host(.sh-m) ha-card .shm-row{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:10px;flex:none;min-height:0}
:host(.sh-m) ha-card .shm-top{height:92px}
:host(.sh-m) ha-card .shm-cols{flex:1 1 auto}
:host(.sh-m) ha-card .shm-c{position:relative!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;width:auto!important;height:auto!important;transform:none!important;display:flex!important;flex-direction:column!important;gap:10px!important;min-width:0;min-height:0}
:host(.sh-m) ha-card .shm-c .lb{flex:1 1 0!important;min-height:0!important}
:host(.sh-m) ha-card .shm-cols .rb-scheme{flex:2.15 1 0!important}
:host(.sh-m) ha-card .shm-cols .rb-extra{flex:.8 1 0!important}
:host(.sh-m) ha-card .shm-c .lb-edge{display:none!important}
:host(.sh-m) ha-card .shm-c .lb-glass{clip-path:none!important;border-radius:20px!important;border:1px solid var(--lb-line,#ffffff33)!important;box-sizing:border-box}
:host(.sh-m) ha-card.sh-theme-dark .shm-c .lb-glass{box-shadow:0 6px 14px #00000059,inset 0 1px #ffffff1c}
:host(.sh-m) ha-card.sh-theme-light .shm-c .lb-glass{box-shadow:0 6px 14px #5a6a7d2e,inset 0 1px #fff}
:host(.sh-m) ha-card .shm-c .lb-in{transform:none!important;padding:0 12px!important;gap:10px!important}
/* HEAT */
:host(.sh-m) ha-card .shm-c .lb-tile{width:56px!important;height:56px!important;border-radius:15px!important}
:host(.sh-m) ha-card .shm-c .lb-flame{filter:drop-shadow(0 0 4px #ff6a1a8c)!important}
:host(.sh-m) ha-card .shm-c .lb-brand{max-width:none!important;padding:0 18px 0 0!important}
:host(.sh-m) ha-card .shm-c .lb-brand b{font-size:24px!important}
:host(.sh-m) ha-card .shm-c .lb-brand small{font-size:11px!important;margin-top:7px!important}
:host(.sh-m) ha-card .shm-c .lb-power{left:auto!important;right:9px!important;top:9px!important}
:host(.sh-m) ha-card .shm-c .lb-power>span{gap:3px!important}
:host(.sh-m) ha-card .shm-c .lb-power svg.pw-svg{width:20px!important;height:23px!important}
:host(.sh-m) ha-card .shm-c .lb-power .pw-warn{width:11px!important;height:11px!important;margin-top:5px!important}
/* clock, date, signal */
:host(.sh-m) ha-card .shm-c .rb.rb-clock .lb-in{padding:6px 14px 0 10px!important;align-items:flex-end!important;justify-content:center!important}
:host(.sh-m) ha-card .shm-c .rb-clock-row{gap:9px!important}
:host(.sh-m) ha-card .shm-c .rb-time{font-size:40px!important;letter-spacing:2px!important;margin-right:-2px!important;-webkit-text-stroke:.8px currentColor}
:host(.sh-m) ha-card .shm-c .rb-signal{height:24px!important;gap:3px!important;margin-bottom:0!important}
:host(.sh-m) ha-card .shm-c .rb-signal i{width:5px!important;border-radius:1.5px 1.5px 1px 1px!important}
:host(.sh-m) ha-card .shm-c .rb-date{font-size:11.5px!important;margin-top:9px!important;max-width:100%!important}
/* outdoor, wind, precipitation */
:host(.sh-m) ha-card .shm-c .lb-well{width:40px!important;height:40px!important}
:host(.sh-m) ha-card .shm-c .lb-txt{gap:5px!important;padding:0!important}
:host(.sh-m) ha-card .shm-c .lb-txt label{font-size:10.5px!important;line-height:1.15!important}
:host(.sh-m) ha-card .shm-c .lb-txt strong{font-size:21px!important}
:host(.sh-m) ha-card .shm-c .lb-rain .lb-txt strong{font-size:14px!important;white-space:normal!important;line-height:1.1!important}
:host(.sh-m) ha-card .shm-c .sh-dots i{width:4px!important;height:4px!important}
/* status / theme row */
:host(.sh-m) ha-card .shm-c .lb-status .lb-in{padding:0 14px!important;justify-content:flex-start!important}
:host(.sh-m) ha-card .shm-c .sh-status{gap:18px!important}
:host(.sh-m) ha-card .shm-c .sh-status .sh-status-icon svg{width:26px!important;height:26px!important}
:host(.sh-m) ha-card .shm-c .sh-status .sh-theme-toggle{width:30px!important;height:30px!important}
/* humidity */
:host(.sh-m) ha-card .shm-c .rb.rb-humidity .lb-in{padding:0 14px!important;justify-content:space-between!important}
:host(.sh-m) ha-card .shm-c .rb-drop{width:24px!important}
:host(.sh-m) ha-card .shm-c .rb-htxt{padding:0 0 0 8px!important}
:host(.sh-m) ha-card .shm-c .rb-htxt label{font-size:10.5px!important}
:host(.sh-m) ha-card .shm-c .rb-htxt strong.humidity-value{font-size:30px!important;margin-top:6px!important}
:host(.sh-m) ha-card .shm-c .humidity-value em.humidity-unit{margin-left:4px!important}
/* connection scheme */
:host(.sh-m) ha-card .shm-c .rb.rb-scheme .lb-in{display:flex!important;flex-direction:column!important;align-items:center!important;justify-content:flex-start!important;padding:14px 6px 8px!important}
:host(.sh-m) ha-card .shm-c .rb-scheme-title{position:static!important;transform:none!important;width:auto!important;max-width:100%!important;font-size:11px!important;margin:0 0 14px!important}
:host(.sh-m) ha-card .shm-c .rb-contacts{position:relative!important;inset:auto!important;display:flex!important;justify-content:space-around!important;align-items:center!important;padding-bottom:14px;width:100%!important;flex:1 1 auto}
:host(.sh-m) ha-card .shm-c .rb-contact.scheme-card{position:relative!important;top:auto!important;right:auto!important;left:auto!important;transform:none!important;width:80px!important}
:host(.sh-m) ha-card .shm-c .rb-ring{width:58px!important;height:58px!important}
:host(.sh-m) ha-card.sh-theme-dark .shm-c .rb-ring{box-shadow:0 0 0 2.5px #59636d,0 0 0 3px #8d97a133,inset 0 1px 1px #ffffff2e,inset 0 -4px 7px #0009,0 4px 9px #000b!important}
:host(.sh-m) ha-card.sh-theme-dark .shm-c .rb-contact.active .rb-ring{box-shadow:0 0 0 2.5px #ff9418,0 0 10px #ff9418aa,inset 0 1px 1px #ffffff2e,inset 0 -4px 7px #0009,0 4px 9px #000b!important}
:host(.sh-m) ha-card.sh-theme-light .shm-c .rb-ring{box-shadow:0 0 0 2.5px #fdfdfe,0 0 0 3px #c9ccd655,inset 0 1px 2px #ffffffcc,inset 0 -4px 7px #a7abb966,0 4px 9px #7d869455!important}
:host(.sh-m) ha-card.sh-theme-light .shm-c .rb-contact.active .rb-ring{box-shadow:0 0 0 2.5px #ff9418,0 0 10px #ff941888,inset 0 1px 2px #ffffffcc,inset 0 -4px 7px #a7abb966,0 4px 9px #7d869455!important}
:host(.sh-m) ha-card .shm-c .rb-alert.scheme-alert-btn{width:21px!important;height:21px!important;right:-7px!important;top:-4px!important;font-size:12px!important;border-width:2px!important}
:host(.sh-m) ha-card .shm-c .rb-clabel.scheme-label{font-size:9.5px!important;max-width:84px!important;margin-top:8px!important}
/* centre dial */
:host(.sh-m) ha-card .shm-dial{position:relative;flex:none;height:332px;display:flex;align-items:center;justify-content:center;z-index:5}
:host(.sh-m) ha-card .shm-dial>.center.group-climate{position:relative!important;left:auto!important;top:auto!important;right:auto!important;bottom:auto!important;transform:none!important;margin:0!important;width:332px!important;min-width:332px!important;max-width:332px!important;height:332px!important}
:host(.sh-m) ha-card .shm-dial .dial.rd{position:relative!important;left:auto!important;top:auto!important;margin:0!important;transform:none!important}
:host(.sh-m) ha-card .shm-dial>.program-pill{top:-9px!important;z-index:30!important}
/* bottom panel */
:host(.sh-m) ha-card .control-panel{position:relative!important;left:auto!important;right:auto!important;top:auto!important;bottom:auto!important;width:auto!important;height:76px!important;min-height:0!important;flex:none!important;margin:0!important;padding:0 6px!important;border-radius:38px!important;transform:none!important;grid-template-columns:repeat(5,minmax(0,1fr))!important;column-gap:0!important;justify-content:stretch!important}
:host(.sh-m) ha-card .control-panel .button{width:54px!important;height:54px!important;border-width:2px!important}
:host(.sh-m) ha-card .control-panel .button svg{width:25px!important;height:25px!important}
/* settings: theme schedule */
.sh-theme-times{display:grid;grid-template-columns:1fr 1fr;gap:10px;padding:10px 0 4px}
.sh-theme-times label{display:flex;flex-direction:column;gap:6px;font-size:12px;color:inherit}
.sh-theme-times input[type=time]{width:100%;min-height:36px;font-size:15px}
.sh-theme-times.is-off{opacity:.5}
.sh-theme-hint{font-size:11px;line-height:1.4;opacity:.7;padding:4px 0 2px}
/* ===== 0.9.0: block / panel transparency ===== */
ha-card .lb-glass,ha-card .lb-edge{opacity:var(--blk-o,1)}
ha-card.sh-theme-dark .control-panel{border-color:color-mix(in srgb,#fff calc(var(--pnl-o,1) * 18%),transparent)!important;background:linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--pnl-o,1) * 11%),transparent) 0%,color-mix(in srgb,#fff calc(var(--pnl-o,1) * 5%),transparent) 45%,color-mix(in srgb,#0a121a calc(var(--pnl-o,1) * 35%),transparent) 100%)!important;box-shadow:0 14px 34px color-mix(in srgb,#000 calc(var(--pnl-o,1) * 67%),transparent),inset 0 1px color-mix(in srgb,#fff calc(var(--pnl-o,1) * 25%),transparent),inset 0 -1px color-mix(in srgb,#000 calc(var(--pnl-o,1) * 40%),transparent)!important;-webkit-backdrop-filter:blur(calc(var(--pnl-o,1) * 18px)) saturate(1.15)!important;backdrop-filter:blur(calc(var(--pnl-o,1) * 18px)) saturate(1.15)!important}
ha-card.sh-theme-light .control-panel{border-color:color-mix(in srgb,#fff calc(var(--pnl-o,1) * 90%),transparent)!important;background:linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--pnl-o,1) * 80%),transparent) 0%,color-mix(in srgb,#fff calc(var(--pnl-o,1) * 55%),transparent) 55%,color-mix(in srgb,#e9eef2 calc(var(--pnl-o,1) * 65%),transparent) 100%)!important;box-shadow:0 14px 30px color-mix(in srgb,#7b8896 calc(var(--pnl-o,1) * 29%),transparent),inset 0 1px color-mix(in srgb,#fff calc(var(--pnl-o,1) * 100%),transparent),inset 0 -1px color-mix(in srgb,#cfd6dc calc(var(--pnl-o,1) * 100%),transparent)!important;-webkit-backdrop-filter:blur(calc(var(--pnl-o,1) * 18px)) saturate(1.15)!important;backdrop-filter:blur(calc(var(--pnl-o,1) * 18px)) saturate(1.15)!important}
:host(.sh-lite) ha-card .control-panel{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
/* ===== 0.9.0: side blocks never swallow taps meant for the dial (−/+ buttons) ===== */
ha-card .lb,ha-card .lb-in{pointer-events:none!important}
ha-card .lb [data-alert-contact],ha-card .lb [data-theme-toggle],ha-card .lb [data-scheme-toggle],ha-card .lb [data-power],ha-card .lb [data-status],ha-card .lb [title],ha-card .lb button,ha-card .lb [role=button],ha-card .lb a,ha-card .lb input{pointer-events:auto!important}
ha-card .center.group-climate .dial .adjust button{z-index:6;touch-action:manipulation}
/* ===== 0.9.0: phone — dial spacing; the dial sits under every block ===== */
:host(.sh-m) ha-card.sh-mobile{aspect-ratio:400/calc(852 + var(--m-top,0) + var(--m-bot,0))!important}
:host(.sh-m) ha-card .device.shm{height:calc((852 + var(--m-top,0) + var(--m-bot,0)) * 1px)!important}
:host(.sh-m) ha-card .shm-row{position:relative;z-index:6;pointer-events:none}
:host(.sh-m) ha-card .shm-row .shm-c{pointer-events:none}
:host(.sh-m) ha-card .control-panel{z-index:6!important}
:host(.sh-m) ha-card .shm-dial{z-index:1!important;margin-top:calc(var(--m-top,0) * 1px)!important;margin-bottom:calc(var(--m-bot,0) * 1px)!important}

/* 0.10.0: more volume for the blocks and the bottom panel — a light top edge, a darker bottom edge, a soft top-left
   sheen and a deeper drop shadow. Everything still follows "Opacity of all blocks" / "Panel opacity". */
ha-card.sh-theme-dark .lb-glass{background:linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--blk-o,1) * 17%),transparent) 0,transparent 1.6cqw),linear-gradient(0deg,color-mix(in srgb,#000 calc(var(--blk-o,1) * 34%),transparent) 0,transparent 1.8cqw),radial-gradient(130% 90% at 18% 0%,color-mix(in srgb,#fff calc(var(--blk-o,1) * 8%),transparent) 0,transparent 62%),linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--blk-o,1) * 11%),transparent) 0%,color-mix(in srgb,#fff calc(var(--blk-o,1) * 5%),transparent) 45%,color-mix(in srgb,#0a121a calc(var(--blk-o,1) * 42%),transparent) 100%),linear-gradient(180deg,color-mix(in srgb,#1b2833 calc(var(--blk-solid,0) * 100%),transparent),color-mix(in srgb,#0a121a calc(var(--blk-solid,0) * 100%),transparent))!important}
ha-card.sh-theme-light .lb-glass{background:linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--blk-o,1) * 95%),transparent) 0,transparent 1.6cqw),linear-gradient(0deg,color-mix(in srgb,#8796a6 calc(var(--blk-o,1) * 26%),transparent) 0,transparent 1.8cqw),radial-gradient(130% 90% at 18% 0%,color-mix(in srgb,#fff calc(var(--blk-o,1) * 55%),transparent) 0,transparent 62%),linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--blk-o,1) * 80%),transparent) 0%,color-mix(in srgb,#fff calc(var(--blk-o,1) * 55%),transparent) 55%,color-mix(in srgb,#dfe5ea calc(var(--blk-o,1) * 75%),transparent) 100%),linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--blk-solid,0) * 100%),transparent),color-mix(in srgb,#e9eef2 calc(var(--blk-solid,0) * 100%),transparent))!important}
ha-card.sh-theme-dark .lb-s0{stop-color:#fff;stop-opacity:.42}
ha-card.sh-theme-dark .lb-s1{stop-color:#fff;stop-opacity:.06}
ha-card.sh-theme-light .lb-s0{stop-color:#fff;stop-opacity:1}
ha-card.sh-theme-light .lb-s1{stop-color:#aab6c2;stop-opacity:.7}
ha-card.sh-theme-dark .lb-edge .lb-sh{fill:#000000d0}
ha-card.sh-theme-light .lb-edge .lb-sh{fill:#5a6a7d66}
:host(.sh-m) ha-card.sh-theme-dark .shm-c .lb-glass{box-shadow:0 10px 22px #0000008c,0 2px 5px #0006,inset 0 1px #ffffff30,inset 0 -1px #00000080!important}
:host(.sh-m) ha-card.sh-theme-light .shm-c .lb-glass{box-shadow:0 10px 22px #5a6a7d40,0 2px 5px #5a6a7d26,inset 0 1px #fff,inset 0 -1px #c3ccd5!important}
ha-card.sh-theme-dark .control-panel{background:linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--pnl-o,1) * 16%),transparent) 0,transparent 1.8cqw),linear-gradient(0deg,color-mix(in srgb,#000 calc(var(--pnl-o,1) * 34%),transparent) 0,transparent 2cqw),radial-gradient(70% 120% at 30% 0%,color-mix(in srgb,#fff calc(var(--pnl-o,1) * 6%),transparent) 0,transparent 70%),linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--pnl-o,1) * 11%),transparent) 0%,color-mix(in srgb,#fff calc(var(--pnl-o,1) * 5%),transparent) 45%,color-mix(in srgb,#0a121a calc(var(--pnl-o,1) * 42%),transparent) 100%),linear-gradient(180deg,color-mix(in srgb,#1b2833 calc(var(--pnl-solid,0) * 100%),transparent),color-mix(in srgb,#0a121a calc(var(--pnl-solid,0) * 100%),transparent))!important;box-shadow:0 18px 40px color-mix(in srgb,#000 calc(var(--pnl-o,1) * 72%),transparent),0 3px 8px color-mix(in srgb,#000 calc(var(--pnl-o,1) * 45%),transparent),inset 0 1.5px color-mix(in srgb,#fff calc(var(--pnl-o,1) * 34%),transparent),inset 0 -2px color-mix(in srgb,#000 calc(var(--pnl-o,1) * 55%),transparent)!important}
ha-card.sh-theme-light .control-panel{background:linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--pnl-o,1) * 100%),transparent) 0,transparent 1.8cqw),linear-gradient(0deg,color-mix(in srgb,#8796a6 calc(var(--pnl-o,1) * 24%),transparent) 0,transparent 2cqw),linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--pnl-o,1) * 80%),transparent) 0%,color-mix(in srgb,#fff calc(var(--pnl-o,1) * 55%),transparent) 55%,color-mix(in srgb,#dfe5ea calc(var(--pnl-o,1) * 75%),transparent) 100%),linear-gradient(180deg,color-mix(in srgb,#fff calc(var(--pnl-solid,0) * 100%),transparent),color-mix(in srgb,#e9eef2 calc(var(--pnl-solid,0) * 100%),transparent))!important;box-shadow:0 18px 36px color-mix(in srgb,#5a6a7d calc(var(--pnl-o,1) * 34%),transparent),0 3px 8px color-mix(in srgb,#5a6a7d calc(var(--pnl-o,1) * 22%),transparent),inset 0 1.5px color-mix(in srgb,#fff calc(var(--pnl-o,1) * 100%),transparent),inset 0 -2px color-mix(in srgb,#bcc6cf calc(var(--pnl-o,1) * 100%),transparent)!important}
/* 0.10.0: right block titles are written like the left ones (first letter capital), not in capitals. */
.rb-htxt label,ha-card .rb-col .rb-scheme-title,ha-card .rb-col .scheme-title,ha-card .rb-col .rb-clabel.scheme-label,.scheme-card .scheme-label{text-transform:none!important}
/* Stage D: a visible focus ring for keyboard users on every button of the card. */
ha-card .control:focus-visible .button,ha-card .adjust button:focus-visible,ha-card [data-scheme-toggle]:focus-visible .rb-ring,ha-card [data-theme-toggle]:focus-visible{outline:2px solid var(--orange,#ff951f);outline-offset:3px}
ha-card .control:focus,ha-card [data-scheme-toggle]:focus{outline:none}
</style>${this._renderShell(renderView,cardStyle)}${this._alertDialog ? `<div class="modal-backdrop alert-backdrop" style="z-index:1150;padding:12px;background:#0009;position:fixed;top:0;left:0;right:0;bottom:0;display:flex;align-items:center;justify-content:center"><section class="modal" tabindex="-1" style="max-width:440px;width:100%;background:#111b21;border:1px solid #ef4444;box-shadow:0 12px 36px #ef444433,0 4px 20px #000;border-radius:14px;padding:18px 20px;color:#f1f5f9;position:relative">
  <button class="modal-close alert-close" style="position:absolute;top:12px;right:14px;background:none;border:none;color:#94a3b8;font-size:22px;cursor:pointer">×</button>
  <div style="display:flex;align-items:center;gap:10px;font-size:16px;font-weight:700;color:#ef4444;margin-bottom:12px">
    <span style="font-size:22px">⚠️</span><span>${this.safe(this._alertDialog.title)}</span>
  </div>
  <div style="font-size:13px;line-height:1.5;color:#e2e8f0;background:#1e293b;padding:12px;border-radius:8px;border-left:3px solid #ef4444;margin-bottom:16px">${this.safe(this._alertDialog.message)}</div>
  <div style="font-size:11px;color:#94a3b8;margin-bottom:16px">${tr('alert_tip')}</div>
  <div style="display:flex;justify-content:flex-end">
    <button class="alert-ok" style="padding:7px 18px;border-radius:8px;background:#ef4444;border:none;color:#fff;font-weight:600;cursor:pointer">${tr('got_it')}</button>
  </div>
</section></div>` : ''}${outageModal}${this._scheduleOpen ? `<div class="modal-backdrop schedule-backdrop" style="z-index:1050;padding:12px"><section class="modal" tabindex="-1" style="max-width:540px;width:100%;max-height:92vh;overflow-y:auto;background:#0d1419;border:1px solid #2d3b45;box-shadow:0 12px 36px #000e;border-radius:14px;padding:16px 18px">
  <button class="modal-close schedule-close" style="top:12px;right:14px">×</button>
  <div class="modal-title" style="display:flex;align-items:center;gap:8px;font-size:16px;color:#f1f5f9;margin-bottom:14px">
    <span>📅</span><b>${tr('programs_title')}</b>
  </div>

  <!-- Quick Eco Timer Block -->
  <div style="background:#142028;border:1px solid #233440;border-radius:10px;padding:12px 14px;margin-bottom:14px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
      <b style="color:#10b981;font-size:13px;display:flex;align-items:center;gap:5px"><span>🌱</span> ${tr('quick_eco')}</b>
      <span style="font-size:11px;color:${ecoTimerActive ? '#10b981' : '#64748b'};font-weight:600">${ecoTimerActive ? (tr('remaining') + ': ' + ecoRemainingMin + ' ' + tr('unit_min')) : tr('off')}</span>
    </div>
    <div style="font-size:11px;color:#94a3b8;margin-bottom:10px">${tr('quick_eco_desc')}</div>
    <div style="display:flex;gap:6px;flex-wrap:wrap">
      <button class="sh-eco-btn ${ecoTimerActive ? '' : 'active'}" data-eco-timer="0" style="padding:6px 10px;border-radius:6px;border:1px solid #334155;background:${ecoTimerActive ? '#1e293b' : '#10b98122'};color:${ecoTimerActive ? '#94a3b8' : '#10b981'};cursor:pointer;font-size:11px">${tr('off')}</button>
      <button class="sh-eco-btn" data-eco-timer="30" style="padding:6px 10px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#e2e8f0;cursor:pointer;font-size:11px">30 ${tr('unit_min')}</button>
      <button class="sh-eco-btn" data-eco-timer="60" style="padding:6px 10px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#e2e8f0;cursor:pointer;font-size:11px">1 ${tr('unit_h')}</button>
      <button class="sh-eco-btn" data-eco-timer="120" style="padding:6px 10px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#e2e8f0;cursor:pointer;font-size:11px">2 ${tr('unit_h')}</button>
      <button class="sh-eco-btn" data-eco-timer="240" style="padding:6px 10px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#e2e8f0;cursor:pointer;font-size:11px">4 ${tr('unit_h')}</button>
      <button class="sh-eco-btn" data-eco-timer="480" style="padding:6px 10px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#e2e8f0;cursor:pointer;font-size:11px">8 ${tr('unit_h')}</button>
    </div>
  </div>

  <!-- Temperature Targets -->
  <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px">
    <div style="background:#142028;border:1px solid #ff8a0044;border-radius:10px;padding:10px 12px">
      <div style="color:var(--orange);font-size:11px;font-weight:700;margin-bottom:4px">🔥 ${tr('target_mode')}</div>
      <div style="display:flex;align-items:center;gap:6px">
        <button class="sh-step-btn" data-target-temp-step="-${currentTempStep}" style="width:24px;height:24px;font-size:14px;padding:0;line-height:1">−</button>
        <span style="font-size:18px;font-weight:700;color:#fff;min-width:55px;text-align:center" data-target-temp-val>${Number(shownTarget).toFixed(1)} °C</span>
        <button class="sh-step-btn" data-target-temp-step="${currentTempStep}" style="width:24px;height:24px;font-size:14px;padding:0;line-height:1">+</button>
      </div>
    </div>
    <div style="background:#142028;border:1px solid #10b98144;border-radius:10px;padding:10px 12px">
      <div style="color:#10b981;font-size:11px;font-weight:700;margin-bottom:4px">🌱 ${tr('eco_temp')}</div>
      <div style="display:flex;align-items:center;gap:6px">
        <button class="sh-step-btn" data-eco-temp-step="-0.1" style="width:24px;height:24px;font-size:14px;padding:0;line-height:1">−</button>
        <span style="font-size:18px;font-weight:700;color:#fff;min-width:55px;text-align:center" data-eco-temp-val>${Number(ecoTemp).toFixed(1)} °C</span>
        <button class="sh-step-btn" data-eco-temp-step="0.1" style="width:24px;height:24px;font-size:14px;padding:0;line-height:1">+</button>
      </div>
    </div>
  </div>

  <!-- Programs List -->
  <div style="display:flex;flex-direction:column;gap:12px;margin-bottom:16px">
    ${Object.entries(progs).map(([pid, p]) => {
      const isProgActive = activeProgId === pid;
      return `<div style="background:#111a21;border:1px solid ${isProgActive ? 'var(--orange)' : '#24323c'};border-radius:10px;padding:12px">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
          <label style="display:flex;align-items:center;gap:8px;cursor:pointer">
            <input type="radio" name="active_prog" value="${pid}" ${isProgActive ? 'checked' : ''} data-select-prog="${pid}" style="accent-color:var(--orange);width:16px;height:16px;cursor:pointer"/>
            <b style="color:${isProgActive ? 'var(--orange)' : '#e2e8f0'};font-size:14px">${this.safe(p.name || pid)}</b>
          </label>
          <div style="display:flex;gap:6px">
            <button class="sh-prog-fill" data-fill-prog="${pid}" data-fill="target" style="padding:3px 8px;border-radius:4px;border:1px solid #ff8a0055;background:#ff8a0015;color:var(--orange);font-size:10px;cursor:pointer">${tr('all_comfort')}</button>
            <button class="sh-prog-fill" data-fill-prog="${pid}" data-fill="eco" style="padding:3px 8px;border-radius:4px;border:1px solid #10b98155;background:#10b98115;color:#10b981;font-size:10px;cursor:pointer">${tr('all_eco')}</button>
            ${(Object.keys(progs).length > 1 && pid !== 'P1') ? `<button class="sh-delete-prog" data-del-prog="${pid}" style="padding:3px 8px;border-radius:4px;border:1px solid #ef444455;background:#ef444415;color:#ef4444;font-size:10px;cursor:pointer">✕</button>` : ''}
          </div>
        </div>
        <!-- 24h interactive timeline -->
        <div style="display:grid;grid-template-columns:repeat(24, 1fr);gap:2px;background:#080d11;padding:6px;border-radius:6px;margin-top:6px">
          ${p.hours.map((val, h) => {
            const isComfort = val === 1;
            const isNowHour = h === curHour;
            return `<button data-hour-toggle="${pid}:${h}" title="${h}:00 - ${isComfort ? tr('target_mode') : tr('eco_mode')}" style="height:26px;border-radius:3px;border:${isNowHour ? '1px solid #fff' : 'none'};background:${isComfort ? 'var(--orange)' : '#10b981'};color:#000;font-size:8px;font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;position:relative">
              ${h % 3 === 0 ? h : ''}
            </button>`;
          }).join('')}
        </div>
        <div style="display:flex;justify-content:space-between;color:#64748b;font-size:9px;margin-top:3px;padding:0 2px">
          <span>00:00</span><span>06:00</span><span>12:00</span><span>18:00</span><span>23:00</span>
        </div>
      </div>`;
    }).join('')}
  </div>

  <div style="display:flex;gap:10px;justify-content:space-between;align-items:center;border-top:1px solid #233440;padding-top:14px">
    <button class="sh-add-prog-btn" style="padding:8px 16px;border-radius:8px;border:1px dashed #475569;background:#1e293b;color:#e2e8f0;font-size:12px;font-weight:600;cursor:pointer;display:flex;align-items:center;gap:6px">
      <span>➕</span> ${tr('add_program')}
    </button>
    <button class="sh-prog-deactivate" style="padding:8px 14px;border-radius:8px;border:1px solid #334155;background:#0f172a;color:#94a3b8;font-size:12px;cursor:pointer">
      ${tr('off')} (${tr('target_mode')})
    </button>
  </div>
</section></div>` : ''}
${this._statsOpen ? `<div class="modal-backdrop stats-backdrop" style="z-index:1050;padding:12px"><section class="modal" tabindex="-1" style="max-width:560px;width:100%;max-height:92vh;overflow-y:auto;background:#0d1419;border:1px solid #2d3b45;box-shadow:0 12px 36px #000e;border-radius:14px;padding:16px 18px">
  <button class="modal-close stats-close" style="top:12px;right:14px">×</button>
  <div class="modal-title" style="display:flex;align-items:center;gap:8px;font-size:16px;color:#f1f5f9;margin-bottom:14px">
    <span>📊</span><b>${tr('history_title')}</b>
  </div>

  <div style="display:flex;gap:8px;align-items:center;justify-content:space-between;background:#142028;border:1px solid #233440;border-radius:10px;padding:8px 12px;margin-bottom:14px">
    <button class="stats-day-prev" style="padding:6px 10px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:#e2e8f0;cursor:pointer;font-size:12px">◀ ${tr('prev_day')}</button>
    <div style="display:flex;align-items:center;gap:6px">
      <input type="date" class="stats-date-input" value="${this._getStatsDateStr()}" style="background:#091015;border:1px solid #334155;color:#e2e8f0;border-radius:6px;padding:4px 8px;font-size:12px;cursor:pointer" />
      <button class="stats-day-today" style="padding:4px 8px;border-radius:6px;border:1px solid #334155;background:#1e293b;color:var(--orange);cursor:pointer;font-size:11px;font-weight:700">${tr('today')}</button>
    </div>
  </div>

  <div style="display:grid;grid-template-columns:repeat(3, 1fr);gap:8px;margin-bottom:14px">
    <div style="background:#142028;border:1px solid #ff8a0033;border-radius:8px;padding:8px 10px;text-align:center">
      <div style="color:#94a3b8;font-size:10px">${tr('contact1_runtime')}</div>
      <div style="color:var(--orange);font-size:15px;font-weight:700;margin-top:2px">${this._calcC1Runtime(this._statsHistory)}</div>
    </div>
    <div style="background:#142028;border:1px solid #38bdf833;border-radius:8px;padding:8px 10px;text-align:center">
      <div style="color:#94a3b8;font-size:10px">${tr('heating_cycles')}</div>
      <div style="color:#38bdf8;font-size:15px;font-weight:700;margin-top:2px">${this._calcC1Cycles(this._statsHistory)}</div>
    </div>
    <div style="background:#142028;border:1px solid #10b98133;border-radius:8px;padding:8px 10px;text-align:center">
      <div style="color:#94a3b8;font-size:10px">${tr('temp_range')}</div>
      <div style="color:#10b981;font-size:15px;font-weight:700;margin-top:2px">${this._calcTempRange(this._statsHistory)}</div>
    </div>
  </div>

  <div style="background:#091015;border:1px solid #1e293b;border-radius:10px;padding:12px 10px;margin-bottom:14px">
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px">
      <span style="font-size:11px;color:#94a3b8">${tr('daily_chart')}</span>
      <div style="display:flex;gap:12px;font-size:10px">
        <span style="display:flex;align-items:center;gap:4px;color:#ff8a00"><span style="width:12px;height:2px;background:#ff8a00;display:inline-block"></span> ${tr('target_mode')}</span>
        <span style="display:flex;align-items:center;gap:4px;color:#10b981"><span style="width:12px;height:2px;background:#10b981;display:inline-block"></span> ${tr('eco_mode')}</span>
        <span style="display:flex;align-items:center;gap:4px;color:#38bdf8"><span style="width:12px;height:2px;background:#38bdf8;display:inline-block"></span> ${tr('room_temp')}</span>
      </div>
    </div>
    <div class="stats-chart-svg" style="width:100%;height:190px;overflow:hidden">
      ${this._renderDailyChartSvg(this._statsHistory, target)}
    </div>
  </div>

  <div style="font-size:10px;color:#64748b;line-height:1.4;text-align:center;padding:0 6px">
    ℹ️ ${tr('stats_notice')}
  </div>
</section></div>` : ''}
${this._confirmDialog?`<div class="modal-backdrop confirm-backdrop" style="z-index:1100"><section class="modal" tabindex="-1" style="max-width:380px"><button class="modal-close confirm-cancel">×</button><div class="modal-title" style="color:var(--orange)">${this._confirmDialog.title}</div><div style="margin:14px 0 10px;font-size:clamp(12px,1.2cqw,16px);line-height:1.45;color:#d8e2ea">${this._confirmDialog.message}</div><div style="margin:10px 0 18px;padding:9px 12px;background:#ff8a0015;border-left:3px solid var(--orange);border-radius:6px;font-size:clamp(11px,1.05cqw,14px);color:#ffaa44;line-height:1.4">${this._confirmDialog.impact}</div><div style="display:flex;gap:10px;justify-content:flex-end;margin-top:14px"><button class="confirm-cancel" style="padding:8px 16px;border-radius:8px;border:1px solid #4f5d68;background:#182228;color:#c8d2dc;cursor:pointer;font-weight:600">${tr('cancel')}</button><button class="confirm-ok" style="padding:8px 18px;border-radius:8px;border:none;background:var(--orange);color:#0a1014;cursor:pointer;font-weight:700">${tr('confirm')}</button></div></section></div>`:''}${this._menuOpen?`<div class="modal-backdrop"><section class="modal" tabindex="-1"><button class="modal-close">×</button><div class="modal-title">${tr('settings')}</div><div class="tabs">
<div class="menu-section ${tab==='hysteresis'?'open':''}"><button data-menu-section="hysteresis" class="menu-head"><span>∿</span><b>${tr('hysteresis')}</b><i>${tab==='hysteresis'?'▲':'▼'}</i></button>${tab==='hysteresis'?`<div class="menu-body">
<div class="sh-hyst-group">
  <div class="sh-hyst-label"><span>${tr('hysteresis_on')}</span><span class="sh-hyst-val" data-hyst-val="on">${Number(currentHOn).toFixed(1)} °C</span></div>
  <div class="sh-hyst-desc">${tr('hyst_on_desc')}</div>
  <div class="sh-hyst-controls">
    <button class="sh-step-btn" data-hyst-step="on" data-step="-0.1">−</button>
    <input type="range" class="sh-slider" data-hyst-slider="on" min="0" max="5" step="0.1" value="${Number(currentHOn).toFixed(1)}" />
    <button class="sh-step-btn" data-hyst-step="on" data-step="0.1">+</button>
  </div>
</div>
<div class="sh-hyst-group">
  <div class="sh-hyst-label"><span>${tr('hysteresis_off')}</span><span class="sh-hyst-val" data-hyst-val="off">${Number(currentHOff).toFixed(1)} °C</span></div>
  <div class="sh-hyst-desc">${tr('hyst_off_desc')}</div>
  <div class="sh-hyst-controls">
    <button class="sh-step-btn" data-hyst-step="off" data-step="-0.1">−</button>
    <input type="range" class="sh-slider" data-hyst-slider="off" min="0" max="5" step="0.1" value="${Number(currentHOff).toFixed(1)}" />
    <button class="sh-step-btn" data-hyst-step="off" data-step="0.1">+</button>
  </div>
</div>
<div class="sh-hyst-group">
  <div class="sh-hyst-label"><span>${tr('temp_step')}</span><span class="sh-hyst-val" data-temp-step-val>${Number(currentTempStep).toFixed(1)} °C</span></div>
  <div class="sh-hyst-desc">${tr('temp_step_desc')}</div>
  <div class="sh-hyst-controls">
    <button class="sh-step-btn" data-temp-step-btn data-step="-0.1">−</button>
    <input type="range" class="sh-slider" data-temp-step-slider min="0.1" max="2" step="0.1" value="${Number(currentTempStep).toFixed(1)}" />
    <button class="sh-step-btn" data-temp-step-btn data-step="0.1">+</button>
  </div>
</div>
<div class="sh-hyst-group">
  <div class="sh-hyst-label"><span>${tr('relay_timeout')}</span><span class="sh-hyst-val" data-relay-timeout-val>${Number(relayTimeoutVal).toFixed(0)} ${tr('unit_s')}</span></div>
  <div class="sh-hyst-desc">${tr('relay_timeout_desc')}</div>
  <div class="sh-hyst-controls">
    <button class="sh-step-btn" data-relay-timeout-btn data-step="-1">−</button>
    <input type="range" class="sh-slider" data-relay-timeout-slider min="5" max="60" step="1" value="${Number(relayTimeoutVal).toFixed(0)}" />
    <button class="sh-step-btn" data-relay-timeout-btn data-step="1">+</button>
  </div>
</div>
<div class="sh-hyst-group">
  <div class="sh-hyst-label"><span>${tr('min_target')}</span><span class="sh-hyst-val" data-min-target-val>${Number(currentMinTarget).toFixed(1)} °C</span></div>
  <div class="sh-hyst-desc">${tr('min_target_desc')}</div>
  <div class="sh-hyst-controls">
    <button class="sh-step-btn" data-min-target-btn data-step="-0.5">−</button>
    <input type="range" class="sh-slider" data-min-target-slider min="5" max="35" step="0.5" value="${Number(currentMinTarget).toFixed(1)}" />
    <button class="sh-step-btn" data-min-target-btn data-step="0.5">+</button>
  </div>
</div>
<div class="sh-hyst-group">
  <div class="sh-hyst-label"><span>${tr('max_target')}</span><span class="sh-hyst-val" data-max-target-val>${Number(currentMaxTarget).toFixed(1)} °C</span></div>
  <div class="sh-hyst-desc">${tr('max_target_desc')}</div>
  <div class="sh-hyst-controls">
    <button class="sh-step-btn" data-max-target-btn data-step="-0.5">−</button>
    <input type="range" class="sh-slider" data-max-target-slider min="5" max="35" step="0.5" value="${Number(currentMaxTarget).toFixed(1)}" />
    <button class="sh-step-btn" data-max-target-btn data-step="0.5">+</button>
  </div>
</div>
</div>`:''}</div>
<div class="menu-section ${tab==='language'?'open':''}"><button data-menu-section="language" class="menu-head"><span>文</span><b>${tr('language')}</b><i>${tab==='language'?'▲':'▼'}</i></button>${tab==='language'?`<div class="menu-body"><div class="popup-choice"><button data-popup-lang="uk" class="${lang==='uk'?'active':''}">Українська</button><button data-popup-lang="en" class="${lang==='en'?'active':''}">English</button></div></div>`:''}</div>
${(()=>{const ts=this._themeSched();return `<div class="menu-section ${tab==='theme'?'open':''}"><button data-menu-section="theme" class="menu-head"><span>◐</span><b>${tr('theme_section')}</b><i>${tab==='theme'?'▲':'▼'}</i></button>${tab==='theme'?`<div class="menu-body"><div class="sh-field-row"><div class="sh-field-header"><span>${tr('theme_sched')}</span><button class="sh-toggle-btn ${ts.enabled?'on':''}" data-theme-sched-toggle type="button" aria-pressed="${ts.enabled}"><span class="sh-toggle-knob"></span></button></div></div><div class="sh-theme-times${ts.enabled?'':' is-off'}"><label><span>☀ ${tr('theme_light_from')}</span><input type="time" class="sh-field-input sh-time-input" step="60" data-theme-time="light" value="${ts.light}"></label><label><span>☾ ${tr('theme_dark_from')}</span><input type="time" class="sh-field-input sh-time-input" step="60" data-theme-time="dark" value="${ts.dark}"></label></div><div class="sh-theme-hint">${tr('theme_sched_hint')}</div></div>`:''}</div>`;})()}
<div class="menu-section ${tab==='labels'?'open':''}"><button data-menu-section="labels" class="menu-head"><span>✎</span><b>${tr('labels')}</b><i>${tab==='labels'?'▲':'▼'}</i></button>${tab==='labels'?`<div class="menu-body">
<p style="margin:0 0 12px;font-size:11px;color:#9aa9b7;line-height:1.4">${tr('labels_hint')}</p>
<div class="sh-labels-list">
  ${[
    {key:'title',title:tr('lbl_title'),def:this.config.title||'HEAT'},
    {key:'subtitle',title:tr('lbl_subtitle'),def:'GAS BOILER'},
    {key:'outdoor',title:tr('lbl_outdoor'),def:tr('outdoor')},
    {key:'wind',title:tr('lbl_wind'),def:tr('wind')},
    {key:'rain',title:tr('lbl_rain'),def:tr('rain')},
    {key:'humidity',title:tr('lbl_humidity'),def:tr('humidity')},
    {key:'scheme',title:tr('lbl_scheme'),def:tr('scheme')},
    {key:'contact1',title:tr('lbl_contact1'),def:tr('contact1')},
    {key:'contact2',title:tr('lbl_contact2'),def:tr('contact2')}
  ].map(it=>`<div class="sh-field-row">
    <div class="sh-field-header">
      <span>${it.title}</span>
      <button class="sh-toggle-btn ${isLabelOn(it.key)?'on':''}" data-label-toggle="${it.key}" type="button" title="${isLabelOn(it.key)?tr('label_hide'):tr('label_show')}"><span class="sh-toggle-knob"></span></button>
    </div>
    <div class="sh-field-controls">
      <input type="text" class="sh-field-input" data-label-input="${it.key}" value="${this.safe(customLabels[it.key]||'')}" placeholder="${this.safe(String(it.def).replace(/<[^>]+>/g,' '))}" />
    </div>
  </div>`).join('')}
</div>
<button class="sh-reset-btn" data-reset-labels type="button">${tr('reset_labels')}</button>
</div>`:''}</div>
</div></section></div>`:''}`)){this._hasRenderedOnce=true;return;}
    const root=this.shadowRoot;this._scheduleLeftLayout();
    const closeMenu=()=>{this._menuOpen=false;this.render()};
    

    // Program selection
    root.querySelectorAll('[data-select-prog]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        const pid = e.target.value;
        this._activeProgId = pid;
        SH_WRITE_STORE(SH_ACTIVE_PROG_KEY, pid);
        this._hass.callService('smart_heating', 'set_program', { entity_id: this.config.entity, program: pid });
        this.render();
      });
    });


    root.querySelector('.stats-date-input')?.addEventListener('change', (e) => {
      if (e.target.value) {
        this._statsDate = e.target.value;
        this._fetchHistoryForStats(this._statsDate);
        this.render();
      }
    });


    root.querySelector('.modal-close')?.addEventListener('click',closeMenu);
    root.querySelector('.modal-backdrop')?.addEventListener('click',e=>{if(e.target.classList.contains('modal-backdrop'))closeMenu()});
    root.querySelector('.modal-backdrop')?.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu()});
    root.querySelector('.modal')?.focus?.({preventScroll:true});
    const curTabs=this.shadowRoot.querySelector('.tabs');
    const curModal=this.shadowRoot.querySelector('.modal');
    if(curTabs&&this._savedTabsScroll!==undefined)curTabs.scrollTop=this._savedTabsScroll;
    if(curModal&&this._savedModalScroll!==undefined)curModal.scrollTop=this._savedModalScroll;
    root.querySelectorAll('[data-menu-section]').forEach(b=>b.addEventListener('click',()=>{this._menuTab=this._menuTab===b.dataset.menuSection?'':b.dataset.menuSection;this.render()}));
    root.querySelectorAll('[data-popup-lang]').forEach(b=>b.addEventListener('click',()=>{
      const chosen=b.dataset.popupLang;
      SH_WRITE_STORE(SH_LANG_KEY,chosen);
      this.config={...this.config,language:chosen};
      this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:this.config},bubbles:true,composed:true}));
      window.dispatchEvent(new CustomEvent('sh-language-changed',{detail:{language:chosen}}));
      this.render();
    }));
    /* 0.9.3: one binding for every settings slider and −/+ pair. Values are read at the moment of the
       tap (never from this render's closure), shown at once and kept as pending until HA confirms. */
    const svc=(service,data)=>this._hass.callService('smart_heating',service,{entity_id:this.config.entity,...data});
    const menuCtls=[
      {key:'hyst_on',slider:'[data-hyst-slider="on"]',btn:'[data-hyst-step="on"]',out:'[data-hyst-val="on"]',min:0,max:5,step:.1,fmt:v=>v.toFixed(1)+' °C',
        apply:v=>svc('set_hysteresis',{hysteresis_on:v,hysteresis_off:this._menuCur('hyst_off')})},
      {key:'hyst_off',slider:'[data-hyst-slider="off"]',btn:'[data-hyst-step="off"]',out:'[data-hyst-val="off"]',min:0,max:5,step:.1,fmt:v=>v.toFixed(1)+' °C',
        apply:v=>svc('set_hysteresis',{hysteresis_on:this._menuCur('hyst_on'),hysteresis_off:v})},
      {key:'temp_step',live:true,slider:'[data-temp-step-slider]',btn:'[data-temp-step-btn]',out:'[data-temp-step-val]',min:.1,max:2,step:.1,fmt:v=>v.toFixed(1)+' °C',
        local:v=>{SH_WRITE_STORE(SH_TEMP_STEP_KEY,String(v));root.querySelectorAll('.adjust button[data-delta]').forEach(b=>{b.dataset.delta=String((Number(b.dataset.delta)<0?-1:1)*v);});root.querySelectorAll('[data-target-temp-step]').forEach(b=>{b.dataset.targetTempStep=String((Number(b.dataset.targetTempStep)<0?-1:1)*v);});},
        apply:v=>svc('set_temp_step',{step:v})},
      {key:'relay_timeout',slider:'[data-relay-timeout-slider]',btn:'[data-relay-timeout-btn]',out:'[data-relay-timeout-val]',min:5,max:60,step:1,fmt:v=>Math.round(v)+' '+this._t('unit_s'),
        apply:v=>svc('set_relay_timeout',{timeout:v})},
      {key:'min_target',slider:'[data-min-target-slider]',btn:'[data-min-target-btn]',out:'[data-min-target-val]',min:5,max:35,step:.5,fmt:v=>v.toFixed(1)+' °C',
        local:v=>SH_WRITE_STORE(SH_MIN_TARGET_KEY,String(v)),apply:v=>svc('set_min_target_temperature',{temperature:v})},
      {key:'max_target',slider:'[data-max-target-slider]',btn:'[data-max-target-btn]',out:'[data-max-target-val]',min:5,max:35,step:.5,fmt:v=>v.toFixed(1)+' °C',
        local:v=>SH_WRITE_STORE(SH_MAX_TARGET_KEY,String(v)),apply:v=>svc('set_max_target_temperature',{temperature:v})},
    ];
    const releaseDrag=()=>{if(!this._activeSliderDragging)return;this._activeSliderDragging=false;if(this._renderSkipped){this._renderSkipped=false;this.render();}};
    for(const ctl of menuCtls){
      const snap=v=>{const n=Number(v);const x=Number.isFinite(n)?n:ctl.min;return Number(Math.min(ctl.max,Math.max(ctl.min,Math.round(x/ctl.step)*ctl.step)).toFixed(2));};
      const show=v=>{this._dirtyParts();root.querySelectorAll(ctl.slider).forEach(sl=>{if(Number(sl.value)!==v)sl.value=String(v);});const o=root.querySelector(ctl.out);if(o)o.textContent=ctl.fmt(v);ctl.local?.(v);};
      const commit=(raw,ms)=>{const v=snap(raw);this._setPv(ctl.key,v,this._menuRaw(ctl.key));show(v);this._sendLater(ctl.key,()=>ctl.apply(v),ms);};
      root.querySelectorAll(ctl.slider).forEach(sl=>{
        sl.addEventListener('pointerdown',()=>{this._activeSliderDragging=true;});
        sl.addEventListener('input',()=>{const v=snap(sl.value);const o=root.querySelector(ctl.out);if(o)o.textContent=ctl.fmt(v);if(ctl.live)ctl.local?.(v);});
        sl.addEventListener('change',()=>{commit(sl.value,SH_SLIDE_DELAY);releaseDrag();});
        ['pointerup','pointercancel','lostpointercapture'].forEach(t=>sl.addEventListener(t,releaseDrag));
      });
      root.querySelectorAll(ctl.btn).forEach(btn=>btn.addEventListener('click',()=>{
        const cur=this._menuCur(ctl.key);const next=snap((Number.isFinite(cur)?cur:ctl.min)+(Number(btn.dataset.step)||0));
        if(next===snap(cur))return;commit(next);}));
    }
    root.querySelectorAll('[data-label-input]').forEach(inp=>{
      inp.addEventListener('input',e=>{
        const key=inp.dataset.labelInput;
        const cur=SH_GET_STORE_JSON('smart_heating_labels');
        cur[key]=e.target.value;
        SH_SET_STORE_JSON('smart_heating_labels',cur);
      });
      inp.addEventListener('blur',()=>this.render());
    });
    const updateLabelVis=(key,visible)=>{
      const visVal=visible?'':'hidden';this._dirtyParts();
      if(key==='title'){const el=root.querySelector('.brand-name b');if(el)el.style.visibility=visVal;}
      else if(key==='subtitle'){const el=root.querySelector('.brand-name small');if(el)el.style.visibility=visVal;}
      else if(key==='outdoor'){const el=root.querySelector('.element-outdoor label');if(el)el.style.visibility=visVal;}
      else if(key==='wind'){const el=root.querySelector('.element-wind label');if(el)el.style.visibility=visVal;}
      else if(key==='rain'){const el=root.querySelector('.element-rain label');if(el)el.style.visibility=visVal;}
      else if(key==='humidity'){root.querySelectorAll('.element-humidity label').forEach(el=>{el.style.visibility=visVal;});}
      else if(key==='scheme'){root.querySelectorAll('.scheme-title').forEach(el=>{el.style.visibility=visVal;});}
      else if(key==='contact1'){const el=root.querySelector('[data-scheme-toggle="1"] .scheme-label');if(el)el.style.visibility=visVal;}
      else if(key==='contact2'){const el=root.querySelector('[data-scheme-toggle="2"] .scheme-label');if(el)el.style.visibility=visVal;}
    };
    root.querySelectorAll('[data-label-toggle]').forEach(btn=>btn.addEventListener('click',e=>{
      e.stopPropagation();
      const key=btn.dataset.labelToggle;
      const cur=SH_GET_STORE_JSON('smart_heating_labels_visible');
      const nowVis=!(cur[key]!==false);
      cur[key]=nowVis;
      SH_SET_STORE_JSON('smart_heating_labels_visible',cur);
      if(nowVis){btn.classList.add('on');btn.title=this._t('label_hide');}
      else{btn.classList.remove('on');btn.title=this._t('label_show');}
      updateLabelVis(key,nowVis);
    }));
    root.querySelector('[data-reset-labels]')?.addEventListener('click',()=>{
      SH_SET_STORE_JSON('smart_heating_labels',{});
      SH_SET_STORE_JSON('smart_heating_labels_visible',{});
      this.render();
    });
    const tabsContainer=root.querySelector('.tabs');
    if(tabsContainer){
      let isDown=false,startY=0,scrollTop=0;
      tabsContainer.addEventListener('pointerdown',e=>{
        if(e.target.closest('input,button,.sh-toggle-btn,.menu-head,.popup-choice'))return;
        isDown=true;startY=e.pageY-tabsContainer.offsetTop;scrollTop=tabsContainer.scrollTop;
        tabsContainer.setPointerCapture?.(e.pointerId);
      });
      tabsContainer.addEventListener('pointerup',e=>{
        isDown=false;
        try{tabsContainer.releasePointerCapture?.(e.pointerId);}catch(_e){}
      });
      tabsContainer.addEventListener('pointercancel',()=>isDown=false);
      tabsContainer.addEventListener('pointermove',e=>{
        if(!isDown)return;
        e.preventDefault();
        const y=e.pageY-tabsContainer.offsetTop;
        tabsContainer.scrollTop=scrollTop-(y-startY)*1.2;
      });
    }
    this._hasRenderedOnce = true;
  }

  /* Stage 3.1.1: one delegated click handler for the screen, bottom panel, program/ECO,
     statistics, outage and confirm/alert windows. It is attached once to the shadow root and
     reads fresh values from this._hass/this.config on every click, so it keeps working when
     the screen is no longer rebuilt on every hass update. The first matching rule wins. */
  _contactOn(n,a){if(n===1)return a.contact_1_effective !== undefined ? Boolean(a.contact_1_effective) : a.contact_1_enabled !== undefined ? Boolean(a.contact_1_enabled) : (this._visualContact1 !== undefined ? this._visualContact1 : (this.config.contact_1_active !== false));return a.contact_2_effective !== undefined ? Boolean(a.contact_2_effective) : a.contact_2_enabled !== undefined ? Boolean(a.contact_2_enabled) : (this._visualContact2 !== undefined ? this._visualContact2 : Boolean(this.config.contact_2_active));}
  _localAlert(n,a){const tr=k=>this._t(k);const code=a[`contact_${n}_alert_code`];const id=a[`contact_${n}_alert_entity`]||'';if(!code)return a[`contact_${n}_alert`]||null;if(code==='unavailable'){const st=a[`contact_${n}_alert_state`];return tr('alert_unavailable').replace('{n}',n).replace('{id}',id).replace('{state}',st||tr('alert_state_missing'));}if(code==='mismatch'){return tr('alert_mismatch').replace('{id}',id).replace('{timeout}',a.relay_timeout??'');}return a[`contact_${n}_alert`]||null;}
  /* Shows the new target on the dial at once, before Home Assistant reports it back. */
  /* A tap burst on −/+ keeps its own value until Home Assistant reports the last one; any other reported value wins. */
  _pendingBase(reported){const p=this._pendingTarget;if(!p)return null;const keep=Date.now()-p.at<4000&&reported!==p.value&&(reported===p.base||p.sent.includes(reported));if(!keep){this._pendingTarget=null;return null;}return p.value;}
  /* 0.9.3: settings −/+ and sliders keep their own value until Home Assistant reports it back,
     so quick taps add up instead of all starting from the last reported value. */
  _pv(key,reported){const p=this._pendVals?.[key];if(!p)return reported;const r=Number(reported);const keep=Date.now()-p.at<5000&&r!==p.value&&(r===p.base||p.sent.includes(r));if(!keep){delete this._pendVals[key];return reported;}return p.value;}
  _setPv(key,value,reported){const all=this._pendVals||(this._pendVals={});const p=all[key];all[key]={value,base:p?p.base:Number(reported),sent:[...(p?p.sent:[]),value],at:Date.now()};}
  _menuRaw(key){const a=this.state(this.config?.entity)?.attributes||{};switch(key){
    case 'hyst_on':return Number(a.hysteresis_on??a.hysteresis??0.5);
    case 'hyst_off':return Number(a.hysteresis_off??0.5);
    case 'temp_step':return a.temp_step!==undefined?Number(a.temp_step):(this._tempStep()??0.5);
    case 'relay_timeout':return a.relay_timeout!==undefined?Number(a.relay_timeout):Number(this._getRelayTimeout());
    case 'min_target':return a.min_target_temperature!==undefined?Number(a.min_target_temperature):Number(this._getMinTarget());
    case 'max_target':return a.max_target_temperature!==undefined?Number(a.max_target_temperature):Number(this._getMaxTarget());
    case 'eco':return a.eco_temperature!==undefined?Number(a.eco_temperature):Number(this._getEcoTemp());}return NaN;}
  _menuCur(key){return Number(this._pv(key,this._menuRaw(key)));}
  _showTarget(value){const root=this.shadowRoot;if(!root)return;this._dirtyParts();const [i,d]=Number(value).toFixed(1).split('.');root.querySelectorAll('.target-int').forEach(el=>{el.textContent=i;});root.querySelectorAll('.target-dec').forEach(el=>{el.textContent=d?'.'+d:'';});}
  /* 0.10.0: a value changed on the card is shown at once and sent to Home Assistant only after the taps stop
     (SH_SEND_DELAY), so a burst of −/+ taps becomes one service call and one state update instead of one per tap.
     Pending sends are flushed when the card is hidden or removed, so nothing is lost. */
  _sendDelay(){const v=Number(this.config?.send_delay);return Number.isFinite(v)&&this.config?.send_delay!==''&&this.config?.send_delay!==null?Math.min(5000,Math.max(0,v)):SH_SEND_DELAY;}
  _sendLater(key,fn,ms){const q=this._sendQ||(this._sendQ={});if(q[key])clearTimeout(q[key].id);
    const wait=ms===undefined?this._sendDelay():Math.min(ms,this._sendDelay());
    q[key]={fn,id:wait>0?setTimeout(()=>this._sendNow(key),wait):0};if(wait<=0)this._sendNow(key);}
  _sendNow(key){const q=this._sendQ;const job=q?.[key];if(!job)return;clearTimeout(job.id);delete q[key];
    const now=Date.now();if(key==='target'&&this._pendingTarget)this._pendingTarget.at=now;else if(this._pendVals?.[key])this._pendVals[key].at=now;
    try{const r=job.fn();if(r&&typeof r.catch==='function')r.catch(err=>console.error('Smart Heating: service call failed',err));}catch(err){console.error('Smart Heating: service call failed',err);}}
  _flushSends(){const q=this._sendQ;if(!q)return;for(const key of Object.keys(q))this._sendNow(key);}
  _sendTarget(value){const entity=this.config?.entity;this._sendLater('target',()=>this._hass?.callService('climate','set_temperature',{entity_id:entity,temperature:value}));}
  _queueRender(){if(typeof requestAnimationFrame!=='function'){this.render();return;}if(this._renderFrame)return;this._renderFrame=requestAnimationFrame(()=>{this._renderFrame=null;this.render();});}
  _onScreenChange(e){const t=e.target;if(!t||typeof t.closest!=='function')return;const tm=t.closest('[data-theme-time]');if(tm&&/^\d{2}:\d{2}$/.test(tm.value)){const next=this._saveThemeSched({[tm.dataset.themeTime==='light'?'light':'dark']:tm.value});if(next.enabled)this._applyThemeSchedule(true);this.render();}}
  _onScreenClick(e){
    if(!this._hass||!this.config?.entity)return;this._dirtyParts();
    const t=e.target;if(!t||typeof t.closest!=='function')return;
    const entity=this.config.entity;
    const c=this.state(entity),a=c?.attributes||{};
    const call=(d,s,data)=>this._hass.callService(d,s,data);
    const closeOutage=()=>{this._outageOpen=false;this._outageDraft=null;this.render();};
    const rules=[
      ['[data-del-prog]',btn=>{
        e.stopPropagation();e.preventDefault();
        const pid=btn.dataset.delProg;const pList=this._getProgramsList();
        if(Object.keys(pList).length>1&&pid!=='P1'){
          delete pList[pid];
          if(this._activeProgId===pid){this._activeProgId='';SH_WRITE_STORE(SH_ACTIVE_PROG_KEY,'');call('smart_heating','set_program',{entity_id:entity,program:'',programs:pList});}
          else call('smart_heating','set_program',{entity_id:entity,programs:pList});
          this._saveProgramsList(pList);this.render();
        }}],
      ['[data-alert-contact]',btn=>{
        e.stopPropagation();
        const n=btn.dataset.alertContact;const msg=this._localAlert(n==='1'?1:2,a);
        this._alertDialog={title:this._t('alert_title').replaceAll('{n}',n),message:msg||this._t('alert_default')};
        this.render();}],
      ['.alert-close, .alert-ok',()=>{this._alertDialog=null;this.render();}],
      ['.confirm-cancel',()=>{this._confirmDialog=null;this.render();}],
      ['.confirm-ok',()=>{const act=this._confirmDialog?.action;this._confirmDialog=null;if(act)act();this.render();}],
      ['[data-theme-toggle]',btn=>{
        e.stopPropagation();e.preventDefault();
        this._setTheme(this._currentTheme()==='dark'?'light':'dark',true);
      }],
      ['[data-theme-sched-toggle]',()=>{const next=this._saveThemeSched({enabled:!this._themeSched().enabled});if(next.enabled)this._applyThemeSchedule(true);else this._schedPeriod=null;this.render();}],
      ['[data-scheme-toggle]',btn=>{
        const n=btn.dataset.schemeToggle==='2'?2:1;const o=n===1?2:1;
        const on=this._contactOn(n,a),other=this._contactOn(o,a);const willBeOn=!on;const p=`c${n}_`;
        const impact=willBeOn?(other?this._t(p+'on_both'):this._t(p+'on_only')):(other?this._t(`c${n}_off_c${o}`):this._t('both_off'));
        this._confirmDialog={title:this._t(p+(willBeOn?'on_title':'off_title')),message:this._t(p+(willBeOn?'on_msg':'off_msg')),impact,
          action:()=>{this[`_visualContact${n}`]=willBeOn;SH_WRITE_STORE(`visual_contact_${n}`,willBeOn);call('smart_heating','set_contact',{entity_id:entity,[`contact_${n}`]:willBeOn});}};
        this.render();}],
      ['.adjust button',b=>{
        const reported=Number(a.temperature);const pend=this._pendingTarget;
        const current=this._pendingBase(reported)??reported;if(!Number.isFinite(current))return;
        const step=(this._tempStep()??Number(a.target_temp_step))||Math.abs(Number(b.dataset.delta))||.5;
        const min=Number.isFinite(Number(a.min_temp))?Number(a.min_temp):this._getMinTarget(),max=Number.isFinite(Number(a.max_temp))?Number(a.max_temp):this._getMaxTarget();
        const next=Math.min(max,Math.max(min,current+Math.sign(Number(b.dataset.delta))*step));
        if(next===current)return;const value=Number(next.toFixed(2));
        const p=this._pendingTarget;this._pendingTarget={value,base:p?p.base:reported,sent:[...(p?p.sent:[]),value],at:Date.now()};this._showTarget(value);
        this._sendTarget(value);}],
      ['[data-power]',()=>{const enabled=c?.state!=='off'&&c?.state!=='unavailable';this._hass.callService('climate','set_hvac_mode',{entity_id:entity,hvac_mode:enabled?'off':'heat'});}],
      ['.control.settings',()=>{this._scheduleOpen=false;this._outageOpen=false;this._statsOpen=false;this._menuTab='';this._menuOpen=true;this.render();}],
      ['[data-program-btn]',()=>{this._scheduleOpen=!this._scheduleOpen;if(this._scheduleOpen){this._statsOpen=false;this._outageOpen=false;this._menuOpen=false;}this.render();}],
      ['.schedule-close',()=>{this._scheduleOpen=false;this.render();}],
      ['[data-hour-toggle]',btn=>{
        const [pid,hStr]=btn.dataset.hourToggle.split(':');const h=Number(hStr);const pList=this._getProgramsList();
        if(pList[pid]){pList[pid].hours[h]=pList[pid].hours[h]===1?0:1;this._saveProgramsList(pList);call('smart_heating','set_program',{entity_id:entity,programs:pList});this.render();}}],
      ['[data-fill-prog]',btn=>{
        const pid=btn.dataset.fillProg;const mode=btn.dataset.fill;const pList=this._getProgramsList();
        if(pList[pid]){pList[pid].hours=Array(24).fill(mode==='target'?1:0);this._saveProgramsList(pList);call('smart_heating','set_program',{entity_id:entity,programs:pList});this.render();}}],
      ['.sh-add-prog-btn',()=>{
        const pList=this._getProgramsList();let nextNum=1;while(pList['P'+nextNum])nextNum++;
        const newPid='P'+nextNum;pList[newPid]={name:newPid,hours:Array(24).fill(1)};
        this._saveProgramsList(pList);call('smart_heating','set_program',{entity_id:entity,programs:pList});this.render();}],
      ['.sh-prog-deactivate',()=>{this._activeProgId='';SH_WRITE_STORE(SH_ACTIVE_PROG_KEY,'');call('smart_heating','set_program',{entity_id:entity,program:''});this.render();}],
      ['[data-eco-timer]',btn=>{
        const dur=Number(btn.dataset.ecoTimer);
        SH_WRITE_STORE(SH_ECO_TIMER_KEY,String(dur>0?Date.now()+dur*60000:0));
        call('smart_heating','set_eco_timer',{entity_id:entity,duration:dur});this.render();}],
      ['[data-target-temp-step]',btn=>{
        const step=Number(btn.dataset.targetTempStep);const reported=Number(a.temperature);const curTarget=this._pendingBase(reported)??reported;
        if(!Number.isFinite(curTarget))return;
        const min=Number.isFinite(Number(a.min_temp))?Number(a.min_temp):this._getMinTarget();
        const max=Number.isFinite(Number(a.max_temp))?Number(a.max_temp):this._getMaxTarget();
        const nextTarget=Math.min(max,Math.max(min,Number((curTarget+step).toFixed(2))));
        if(nextTarget===curTarget)return;
        const pt=this._pendingTarget;this._pendingTarget={value:nextTarget,base:pt?pt.base:reported,sent:[...(pt?pt.sent:[]),nextTarget],at:Date.now()};this._showTarget(nextTarget);
        this._sendTarget(nextTarget);
        // eco must stay at least 0.5 below target; pull it down if the new target no longer leaves room for it.
        const curEco=this._menuCur('eco');
        if(Number.isFinite(curEco)&&curEco>nextTarget-0.5){const eco=Number((nextTarget-0.5).toFixed(1));this._setPv('eco',eco,this._menuRaw('eco'));this._sendLater('eco',()=>call('smart_heating','set_eco_temperature',{entity_id:entity,temperature:eco}));}
        this._queueRender();}],
      ['[data-eco-temp-step]',btn=>{
        const step=Number(btn.dataset.ecoTempStep);const curEco=this._menuCur('eco');const rt=Number(a.temperature);const curTarget=this._pendingBase(rt)??rt;
        const ecoCeiling=Number.isFinite(curTarget)?curTarget-0.5:30;
        const nextEco=Math.max(10,Math.min(30,Math.min(ecoCeiling,Number(((Number.isFinite(curEco)?curEco:18)+step).toFixed(1)))));
        if(nextEco===curEco)return;this._setPv('eco',nextEco,this._menuRaw('eco'));
        this._sendLater('eco',()=>call('smart_heating','set_eco_temperature',{entity_id:entity,temperature:nextEco}));this._queueRender();}],
      ['[data-stats-btn]',()=>{this._statsOpen=!this._statsOpen;if(this._statsOpen){this._scheduleOpen=false;this._outageOpen=false;this._menuOpen=false;this._fetchHistoryForStats(this._getStatsDateStr());}this.render();}],
      ['.stats-close',()=>{this._statsOpen=false;this.render();}],
      ['.stats-day-prev',()=>{
        const cur=new Date(this._getStatsDateStr());cur.setDate(cur.getDate()-1);
        this._statsDate=`${cur.getFullYear()}-${String(cur.getMonth()+1).padStart(2,'0')}-${String(cur.getDate()).padStart(2,'0')}`;
        this._fetchHistoryForStats(this._statsDate);this.render();}],
      ['.stats-day-today',()=>{
        const now=new Date();
        this._statsDate=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,'0')}-${String(now.getDate()).padStart(2,'0')}`;
        this._fetchHistoryForStats(this._statsDate);this.render();}],
      ['[data-outage-btn]',()=>{if(this._outageOpen){closeOutage();return;}this._outageOpen=true;this._outageDraft=null;this._scheduleOpen=false;this._statsOpen=false;this._menuOpen=false;this.render();}],
      ['.outage-close, .outage-cancel',()=>closeOutage()],
      ['[data-od-toggle]',btn=>{if(!this._outageDraft)return;const k=btn.dataset.odToggle;this._outageDraft[k]=!this._outageDraft[k];this.render();}],
      ['[data-od-step]',btn=>{if(!this._outageDraft)return;const k=btn.dataset.odStep;const lim={outage_pre_off_min:[0,240],outage_resume_min:[0,240],preheat_lead_min:[1,240],preheat_delta:[0.1,5]}[k];if(!lim)return;const v=Number(this._outageDraft[k])+Number(btn.dataset.delta);this._outageDraft[k]=Number(Math.min(lim[1],Math.max(lim[0],v)).toFixed(1));this.render();}],
      ['[data-od-save]',btn=>{const d=this._outageDraft;if(!d||btn.disabled)return;if(d.outage_control_enabled&&d.preheat_enabled&&!(Number(d.preheat_lead_min)>Number(d.outage_pre_off_min)))return;
        Promise.resolve(call('smart_heating','set_power_outage',{entity_id:entity,outage_control_enabled:Boolean(d.outage_control_enabled),outage_pre_off_min:Number(d.outage_pre_off_min)||0,outage_resume_min:Number(d.outage_resume_min)||0,preheat_enabled:Boolean(d.preheat_enabled),preheat_lead_min:Number(d.preheat_lead_min)||20,preheat_delta:Number(d.preheat_delta)||0.1})).then(closeOutage,err=>console.error('Smart Heating: set_power_outage failed',err));}],
    ];
    for(const [sel,fn] of rules){const el=t.closest(sel);if(el&&this.shadowRoot.contains(el)){fn(el);return;}}
    /* Backdrops close only when the click lands on the backdrop itself. */
    const cl=t.classList;if(!cl)return;
    if(cl.contains('schedule-backdrop')){this._scheduleOpen=false;this.render();}
    else if(cl.contains('stats-backdrop')){this._statsOpen=false;this.render();}
    else if(cl.contains('outage-backdrop'))closeOutage();
  }

  _getStatsDateStr() {
    if (!this._statsDate) {
      const now = new Date();
      const yr = now.getFullYear();
      const mo = String(now.getMonth() + 1).padStart(2, '0');
      const da = String(now.getDate()).padStart(2, '0');
      this._statsDate = `${yr}-${mo}-${da}`;
    }
    return this._statsDate;
  }

  _getProgramsList() {
    return this._getPrograms();
  }

  _saveProgramsList(progs) {
    this._progsList = progs;
    SH_SET_STORE_JSON(SH_PROG_KEY, progs);
  }

  async _fetchHistoryForStats(dateStr) {
    if (!this._hass || !dateStr) return;
    this._statsRequested = dateStr;
    const n = new Date(), todayStr = `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`;
    this._statsCache = this._statsCache || {};
    /* Stage 3.12: today's history is refreshed at most once a minute. */
    if (dateStr === todayStr && this._statsToday && this._statsToday.date === dateStr && Date.now() - this._statsToday.at < 60000) {
      this._statsHistory = this._statsToday.res;
      this.render();
      return;
    }
    if (dateStr !== todayStr && this._statsCache[dateStr]) {
      this._statsHistory = this._statsCache[dateStr];
      this.render();
      return;
    }
    try {
      const parts = dateStr.split('-');
      const start = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 0, 0, 0);
      const end = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]), 23, 59, 59, 999);
      const climateId = this.config?.entity, relayId = this._contact1EntityId();
      if (!climateId && !relayId) return;
      const period = { type: 'history/history_during_period', start_time: start.toISOString(), end_time: end.toISOString() };
      /* Stage 3.7: the chart needs the climate attributes (room/target temperature); the relay only needs its on/off states. */
      const [climateRes, relayRes] = await Promise.all([
        climateId ? this._hass.callWS({ ...period, entity_ids: [climateId], minimal_response: false, no_attributes: false }) : {},
        relayId && relayId !== climateId ? this._hass.callWS({ ...period, entity_ids: [relayId], minimal_response: true, no_attributes: true }) : {},
      ]);
      const res = { ...(climateRes || {}), ...(relayRes || {}) };
      if (this._statsRequested !== dateStr) return;
      if (dateStr === todayStr) this._statsToday = { date: dateStr, at: Date.now(), res };
      if (dateStr !== todayStr) {
        const keys = Object.keys(this._statsCache);
        if (keys.length >= 7) delete this._statsCache[keys[0]];
        this._statsCache[dateStr] = res;
      }
      this._statsHistory = res;
      this.render();
    } catch (err) {
      console.warn('SmartHeatingCard: history fetch failed', err);
    }
  }

  _calcC1Runtime(history) {
    if (!history) return `0 ${this._t('unit_min')}`;
    const c1Id = this._contact1EntityId();
    const states = (c1Id && history[c1Id]) ? history[c1Id] : [];
    if (!states.length) return `0 ${this._t('unit_min')}`;
    let totalMs = 0;
    let onStart = null;
    for (const pt of states) {
      const st = pt.s || pt.state;
      const ts = (pt.lu || pt.last_updated_ts || 0) * 1000 || (pt.last_updated ? new Date(pt.last_updated).getTime() : 0);
      if (st === 'on') {
        if (!onStart) onStart = ts;
      } else {
        if (onStart && ts) {
          totalMs += Math.max(0, ts - onStart);
          onStart = null;
        }
      }
    }
    const mins = Math.round(totalMs / 60000);
    const hrs = Math.floor(mins / 60);
    const remMins = mins % 60;
    const m = this._t('unit_min'), h = this._t('unit_h');
    return hrs > 0 ? `${hrs} ${h} ${remMins} ${m}` : `${remMins} ${m}`;
  }

  _calcC1Cycles(history) {
    if (!history) return '0';
    const c1Id = this._contact1EntityId();
    const states = (c1Id && history[c1Id]) ? history[c1Id] : [];
    let count = 0;
    for (const pt of states) {
      if ((pt.s || pt.state) === 'on') count++;
    }
    return String(count);
  }

  _calcTempRange(history) {
    try {
      const climateId = this.config?.entity;
      const states = (climateId && history?.[climateId]) ? history[climateId] : [];
      const temps = [];
      for (const pt of states) {
        const val = parseFloat(pt.a?.current_temperature ?? pt.s ?? pt.state);
        if (!isNaN(val)) temps.push(val);
      }
      if (!temps.length) {
        const cur = climateId ? this.state(climateId)?.attributes?.current_temperature : null;
        return cur != null ? `${cur} °C` : '—';
      }
      return `${Math.min(...temps).toFixed(1)} – ${Math.max(...temps).toFixed(1)} °C`;
    } catch (e) {
      return '—';
    }
  }

  _renderDailyChartSvg(history, target) {
    const W = 520, H = 180, padL = 35, padR = 15, padT = 15, padB = 25;
    const chartW = W - padL - padR, chartH = H - padT - padB;

    let gridSvg = '';
    const hours = [0, 6, 12, 18, 24];
    for (const h of hours) {
      const x = padL + (h / 24) * chartW;
      gridSvg += `<line x1="${x}" y1="${padT}" x2="${x}" y2="${padT + chartH}" stroke="#1e293b" stroke-dasharray="3,3" />`;
      gridSvg += `<text x="${x}" y="${H - 8}" fill="#64748b" font-size="10" text-anchor="${h === 0 ? 'start' : h === 24 ? 'end' : 'middle'}">${String(h).padStart(2,'0')}:00</text>`;
    }

    const climateId = this.config?.entity;
    const clStates = (climateId && history?.[climateId]) ? history[climateId] : [];
    const dateStr = this._getStatsDateStr();
    const dayStart = new Date(`${dateStr}T00:00:00`).getTime();
    const dayEnd = new Date(`${dateStr}T23:59:59`).getTime();

    /* Room (current) temperature, and the target actually applied at that
       moment -- effective_target_temperature already accounts for the eco
       timer/schedule, falling back to the raw setpoint on older history
       points that predate that attribute. A point is "eco" whenever the
       applied target sits below the raw one. */
    const pts = [];
    const targetPts = [];
    for (const pt of clStates) {
      const a = pt.a || {};
      const ts = (pt.lu || pt.last_updated_ts || 0) * 1000 || (pt.last_updated ? new Date(pt.last_updated).getTime() : 0);
      if (ts < dayStart || ts > dayEnd) continue;
      const val = parseFloat(a.current_temperature ?? pt.s ?? pt.state);
      if (!isNaN(val)) pts.push({ t: ts, v: val });
      const rawTarget = parseFloat(a.temperature);
      const effTarget = parseFloat(a.effective_target_temperature);
      const tv = !isNaN(effTarget) ? effTarget : rawTarget;
      if (!isNaN(tv)) {
        const eco = !isNaN(rawTarget) && !isNaN(effTarget) && effTarget < rawTarget - 0.05;
        targetPts.push({ t: ts, v: tv, eco });
      }
    }

    let minT = 18, maxT = 26;
    const allVals = pts.map(p => p.v).concat(targetPts.map(p => p.v));
    if (allVals.length) {
      minT = Math.floor(Math.min(...allVals) - 1);
      maxT = Math.ceil(Math.max(...allVals) + 1);
    } else if (target != null && !isNaN(Number(target))) {
      minT = Math.floor(Number(target) - 1);
      maxT = Math.ceil(Number(target) + 1);
    }
    if (maxT <= minT) maxT = minT + 5;

    let yAxisSvg = '';
    yAxisSvg += `<text x="${padL - 6}" y="${padT + 10}" fill="#64748b" font-size="9" text-anchor="end">${maxT}°</text>`;
    yAxisSvg += `<text x="${padL - 6}" y="${padT + chartH}" fill="#64748b" font-size="9" text-anchor="end">${minT}°</text>`;

    const xOf = (t) => padL + ((t - dayStart) / (dayEnd - dayStart)) * chartW;
    const yOf = (v) => padT + (1 - (v - minT) / (maxT - minT)) * chartH;

    /* One <path> per contiguous eco/normal run, sharing the boundary point
       with its neighbour so the line stays visually unbroken. */
    let targetSvg = '';
    if (targetPts.length > 1) {
      let run = [targetPts[0]];
      const flushRun = (nextPoint) => {
        if (nextPoint) run.push(nextPoint);
        if (run.length > 1) {
          const d = run.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.t).toFixed(1)} ${yOf(p.v).toFixed(1)}`).join(' ');
          const color = run[0].eco ? '#10b981' : '#ff8a00';
          targetSvg += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />`;
        }
      };
      for (let i = 1; i < targetPts.length; i++) {
        const p = targetPts[i];
        if (p.eco === run[run.length - 1].eco) {
          run.push(p);
        } else {
          flushRun(p);
          run = [p];
        }
      }
      flushRun(null);
    } else if (target != null && !isNaN(Number(target))) {
      const yT = yOf(Number(target));
      targetSvg = `<line x1="${padL}" y1="${yT}" x2="${padL + chartW}" y2="${yT}" stroke="#ff8a00" stroke-width="1.2" stroke-dasharray="4,4" opacity="0.8" />`;
    }

    let tempSvg = '';
    if (pts.length > 1) {
      const pathD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${xOf(p.t).toFixed(1)} ${yOf(p.v).toFixed(1)}`).join(' ');
      tempSvg = `<path d="${pathD}" fill="none" stroke="#38bdf8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />`;
    } else {
      tempSvg = `<text x="${W/2}" y="${H/2}" fill="#475569" font-size="12" text-anchor="middle">${this._t('history_empty')}</text>`;
    }

    return `<svg viewBox="0 0 ${W} ${H}" width="100%" height="100%" preserveAspectRatio="none">
      ${gridSvg}
      ${yAxisSvg}
      ${targetSvg}
      ${tempSvg}
    </svg>`;
  }

}
if(!customElements.get('smart-heating-card-beta'))customElements.define('smart-heating-card-beta',SmartHeatingCard);
/* Ukrainian labels are the source strings; the map below provides the English UI. */
const SH_EDITOR_EN = {
  'Затримка відправки −/+ у Home Assistant': 'Delay before −/+ is sent to Home Assistant',
  'Розкладка картки': 'Card layout', 'Авто': 'Auto', 'Телефон': 'Phone', 'Широка': 'Wide',
  'ФОН': 'BACKGROUND', 'Власне зображення фону': 'Custom background image', 'Завантажити файл': 'Upload file', 'Стандартний фон': 'Default background',
  'Розмитість фону': 'Background blur', 'Затемнення фону': 'Background dimming', 'Скляний контейнер картки': 'Card glass container', 'Розмитість скла': 'Glass blur',
  'Оберіть файл зображення': 'Choose an image file', 'Завантаження…': 'Uploading…', 'Зображення збережено в Home Assistant': 'Image saved in Home Assistant',
  'Вбудоване зображення': 'Embedded image', 'Не вдалося завантажити зображення': 'Image upload failed',
  'Налаштування блоків': 'Block settings', 'ОСНОВНЕ': 'GENERAL', 'РОЗКЛАДКА': 'LAYOUT', 'ЗАГАЛЬНА РОЗКЛАДКА': 'OVERALL LAYOUT', 'ШАПКА': 'HEADER',
  'КЛІМАТ': 'CLIMATE', 'ВОЛОГІСТЬ': 'HUMIDITY', 'ПОГОДА': 'WEATHER', 'КЕРУВАННЯ': 'CONTROL',
  'ПАНЕЛЬ': 'PANEL', 'ВІЗУАЛЬНІ ЕФЕКТИ': 'VISUAL EFFECTS',
  'Назва пристрою': 'Device name', 'Ентіті пристрою': 'Device entity', 'Мова інтерфейсу': 'Interface language',
  'Пропорція картки (Шир/Вис)': 'Card ratio (W/H)', 'Заокруглення картки': 'Card corner radius', 'Ширина рамки екрана': 'Screen frame width',
  'Вертикальний зсув рядка': 'Content row offset',
  'Горизонталь': 'Horizontal position', 'Вертикаль': 'Vertical position', 'Розмір': 'Size',
  'Зсув по X': 'Offset X', 'Зсув по Y': 'Offset Y', 'Зсув лінії': 'Divider offset',
  'Назва та іконка': 'Name and icon', 'Назва': 'Name', 'Іконка': 'Icon',
  'Дата і поточний час': 'Date and current time', 'Дата': 'Date', 'Поточний час': 'Current time',
  'Рівень сигналу': 'Signal level',
  'Група шапки': 'Header group', 'Група погоди': 'Weather group', 'Група клімату': 'Climate group',
  'ЛІВИЙ БЛОК': 'LEFT BLOCK', 'ЦЕНТРАЛЬНА ЧАСТИНА': 'CENTER', 'ПРАВИЙ БЛОК': 'RIGHT BLOCK', 'ЗОВНІШНІЙ ВИГЛЯД': 'APPEARANCE', 'Загальна розкладка': 'Overall layout', 'Позиція лівого блоку': 'Left block position', 'Позиція центральної частини': 'Center position', 'Позиція панелі': 'Bottom panel position',
  'Група нижньої панелі': 'Bottom panel group',
  'Центральне коло': 'Center dial', 'Розмір назви': 'Title size', 'Розмір значення': 'Value size', 'Розмір текстів': 'Text sizes', 'Ширина колонки': 'Column width', 'Висота колонки': 'Column height', 'Вимкнення світла, розігрів': 'Power outage, pre-heat', 'Заокруглення кутів': 'Corner radius', 'Вся центральна частина (коло з елементами)': 'Whole centre group (dial with elements)', 'Блок увімкнення / вимкнення світла': 'Power on / off block', 'Показувати блок світла': 'Show power block', 'Поточна температура': 'Current temperature',
  'Цільова температура': 'Target temperature', 'Кнопки −/+': '−/+ buttons',
  'Ціла частина температури': 'Temperature integer', 'Десяткова частина температури': 'Temperature decimal',
  'Одиниця температури': 'Temperature unit', 'Відстань між цифрами': 'Digit spacing',
  'Розмір десяткової частини': 'Decimal size', 'Розмір знаку температури': 'Unit size',
  'Відстань до знаку': 'Gap before unit', 'Відстань між кнопками': 'Button spacing',
  'Розмір іконок кнопок': 'Button icon size', 'Діаметр кнопок': 'Button diameter',
  'Вологість в кімнаті': 'Room humidity', 'Показувати вологість': 'Show humidity',
  'Ціла частина вологості': 'Humidity integer', 'Десяткова частина вологості': 'Humidity decimal',
  'Знак відсотка': 'Percent sign',
  'Температура на вулиці': 'Outdoor temperature', 'Вітер': 'Wind', 'Опади': 'Precipitation',
  'Показувати температуру на вулиці': 'Show outdoor temperature', 'Показувати вітер': 'Show wind',
  'Показувати опади': 'Show precipitation',
  'Ентіті температури на вулиці': 'Outdoor temperature entity', 'Ентіті вітру': 'Wind entity',
  'Ентіті опадів': 'Precipitation entity', 'Ентіті вологості': 'Humidity entity',
  'Підключення': 'Connection', 'неактивно': 'inactive',
  'Висота панелі': 'Panel height', 'Розмір кнопок': 'Button size',
  'Анімоване полум’я': 'Animated flame', 'Анімація під час роботи котла': 'Boiler animation', 'Анімований фон кола температури': 'Animated temperature dial background',
  'Прозорість ефекту': 'Effect opacity', 'Увімкнено': 'Enabled', 'Вимкнено': 'Disabled',
  'Жоден контакт не підключено в налаштуваннях пристрою Smart Heating.': 'No contact is connected in the Smart Heating device settings.',
  'Контакт 1 (Термостат) при вимкненні HA': 'Contact 1 (Thermostat) on HA shutdown',
  'Контакт 2 (Програматор) при вимкненні HA': 'Contact 2 (Programmer) on HA shutdown',
  'Вимкнути': 'Turn off', 'Залишити як є': 'Keep as is',
  'Відключення світла та інвертор': 'Power outage and inverter', 'Сенсор часу наступного відключення': 'Next outage time sensor',
  'Сенсор часу увімкнення світла': 'Power back time sensor', 'Вимкнути котел за, хв': 'Turn boiler off before, min',
  'Увімкнути, якщо відключення не сталося, через, хв': 'Resume if no outage after, min',
  'Шаблон «живлення від інвертора» (true = інвертор)': 'Inverter template (true = on inverter)', 'Зберегти': 'Save', 'Збережено': 'Saved',
  'Режим живлення': 'Power mode',
  'Керувати котлом за графіком відключень': 'Control the boiler by the outage schedule',
  'Прогрів перед відключенням': 'Pre-heat before the outage',
  'Перевірити температуру за, хв до відключення': 'Check the temperature before the outage, min',
  'Увімкнути, якщо нижче цільової на, °C': 'Turn on if below the target by, °C',
  'Перевірка прогріву має бути раніше, ніж вимкнення котла': 'The pre-heat check must be earlier than the boiler turn-off'};
class SmartHeatingCardEditor extends HTMLElement {
  setConfig(config){this.config={...config};if(this._dragging)return;if(this._quietJson&&this.shadowRoot?.firstChild&&JSON.stringify(this.config)===this._quietJson)return;this._quietJson=null;if(!this._open)this._open=this._restoreOpen();this.render()}
  set hass(hass){const prev=this._hass;this._hass=hass;if(this._dragging)return;const ent=this.config?.entity;if(!prev||!ent||prev.states?.[ent]!==hass?.states?.[ent])this.render()}
  _restoreOpen(){const fallback={general:true,background:false,layout:false,left:false,center:false,right:false,panel:false,appearance:false};try{return {...fallback,...JSON.parse(SH_READ_STORE(SH_OPEN_KEY)||'{}')}}catch(error){return fallback}}
  _emit(quiet){this._quietJson=quiet?JSON.stringify(this.config):null;this.dispatchEvent(new CustomEvent('config-changed',{detail:{config:{...this.config}},bubbles:true,composed:true}))}
  _set(k,v,quiet=false){if(this._emitTimer){clearTimeout(this._emitTimer);this._emitTimer=null;}const value=typeof v==='number'?(Number.isFinite(v)?v:(this.config[k]??0)):v;this.config={...this.config,[k]:value};if(k==='theme'&&(value==='light'||value==='dark'))SH_WRITE_STORE(SH_THEME_KEY,value);this._emit(quiet)}
  /* D6: while a slider is dragged the preview is refreshed at most every 120 ms; release commits at once. */
  _setLazy(k,v){this.config={...this.config,[k]:v};if(!this._emitTimer)this._emitTimer=setTimeout(()=>{this._emitTimer=null;this._emit(true);},120);}
  _toggleSection(k){this._open[k]=!this._open[k];SH_WRITE_STORE(SH_OPEN_KEY,JSON.stringify(this._open));this.render()}
  connectedCallback(){if(this._onLangChange)return;this._onLangChange=()=>this.render();window.addEventListener('sh-language-changed',this._onLangChange);}
  disconnectedCallback(){if(!this._onLangChange)return;window.removeEventListener('sh-language-changed',this._onLangChange);this._onLangChange=null;}
  /* The settings-window preference is authoritative; config.language is only a
     migration fallback for cards that have no saved local preference yet. */
  _language(){const saved=SH_READ_STORE(SH_LANG_KEY);if(saved)return saved;
    if(this.config?.language)return this.config.language;
    const hl=this._hass?.locale?.language||this._hass?.language;
    if(hl)return hl.toLowerCase().startsWith('uk')?'uk':'en';
    return 'en';}
  _ui(value){return this._language()==='en'?(SH_EDITOR_EN[value]||value):value}
  _default(key,fallback){return Object.prototype.hasOwnProperty.call(SH_DEFAULTS,key)?SH_DEFAULTS[key]:fallback}
  /* One slider row: −/+ steppers, range, live value and a reset-to-default button. */
  _ctrl(label,key,{min=-100,max=100,step=.5,unit='%',fallback=0}={}){
    const defaultValue=this._default(key,fallback);
    const value=Number.isFinite(Number(this.config[key]))?Number(this.config[key]):defaultValue;
    const percentScale=key==='blocks_opacity'||key==='panel_opacity'?100:1;
    const invert=percentScale===100;const span=invert?2:1;const tidy=v=>Number(Number(v).toFixed(6));
    /* 0.10.1: the two opacity sliders show transparency (0% = fully opaque, 50% = the usual glass, 100% = fully transparent) over a stored 0..2 range; every other slider shows its stored value. */
    const displayValue=tidy(invert?(1-value/span)*percentScale:value),displayDefault=tidy(invert?(1-defaultValue/span)*percentScale:defaultValue);
    const displayUnit=percentScale===100?'%':unit;
    const digits=percentScale===100?0:step<1?2:0;
    return `<div class="control-row"><span>${this._ui(label)}</span><div class="control-line"><button data-step="${key}" data-delta="-${step}">−</button><input id="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${displayValue}" data-default="${displayDefault}" data-scale="${percentScale}" data-span="${span}" data-invert="${invert?1:0}" data-unit="${displayUnit}" data-digits="${digits}"><button data-step="${key}" data-delta="${step}">+</button><strong id="${key}-value">${Number(displayValue).toFixed(digits)}${displayUnit}</strong><button class="reset-control" type="button" data-reset="${key}" title="Reset" aria-label="Reset ${this._ui(label)}">↺</button></div></div>`;
  }
  _toggle(label,key){const on=(this.config[key]??(SH_DEFAULTS[key]===false?false:undefined))!==false;return `<div class="field switch-row"><label>${this._ui(label)}</label><button class="toggle ${on?'on':''}" data-visibility-toggle="${key}" role="switch" aria-checked="${on}"><span></span><b>${on?this._ui('Увімкнено'):this._ui('Вимкнено')}</b></button></div>`}
  /* Horizontal / vertical / size trio shared by every positionable block. */
  _place(prefix){return this._ctrl('Горизонталь',prefix+'_x',{min:-100,max:100,step:.5,unit:'%'})+this._ctrl('Вертикаль',prefix+'_y',{min:-100,max:100,step:.5,unit:'%'})+this._ctrl('Розмір',prefix+'_s',{min:.25,max:4,step:.01,unit:'',fallback:1})}
  _placeXY(prefix){return this._ctrl('Горизонталь',prefix+'_x',{min:-100,max:100,step:.5,unit:'%'})+this._ctrl('Вертикаль',prefix+'_y',{min:-100,max:100,step:.5,unit:'%'})}
  /* D6: separate text size for the block title and its value. */
  _textSizes(px){return this._ctrl('Розмір назви',px+'_ts',{min:.3,max:3,step:.05,unit:'',fallback:1})+this._ctrl('Розмір значення',px+'_vs',{min:.3,max:3,step:.05,unit:'',fallback:1})}
  _block(title,body){return `<div class="element"><b>${this._ui(title)}</b>${body}</div>`}
  _element(title,prefix){return this._block(title,this._place(prefix))}
  /* Stage 5 settings live in the integration (Store), not in the card config. */
  _powerBlock(a){
    const d=this._powerDraft||(this._powerDraft={outage_entity:a.outage_entity||'',power_back_entity:a.power_back_entity||'',outage_pre_off_min:a.outage_pre_off_min??10,outage_resume_min:a.outage_resume_min??15,inverter_template:a.inverter_template||'',outage_control_enabled:a.outage_control_enabled!==false,preheat_enabled:a.preheat_enabled===true,preheat_lead_min:a.preheat_lead_min??20,preheat_delta:a.preheat_delta??0.1});
    const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
    /* Schedule and pre-heat rows: the caption sits under its field or switch. */
    const num=(label,key,min=0,max=240,step=1)=>`<div class="field label-below"><input data-power="${key}" type="number" min="${min}" max="${max}" step="${step}" value="${esc(d[key])}"><label>${this._ui(label)}</label></div>`;
    const sw=(label,key)=>{const on=Boolean(d[key]);return `<div class="field label-below"><button type="button" class="toggle ${on?'on':''}" data-power-toggle="${key}" role="switch" aria-checked="${on}"><span></span><b>${on?this._ui('Увімкнено'):this._ui('Вимкнено')}</b></button><label>${this._ui(label)}</label></div>`};
    const mode=a.power_mode||'normal';
    /* Pre-heat exists only while the schedule control is on. */
    const preheatInvalid=d.outage_control_enabled&&d.preheat_enabled&&!(Number(d.preheat_lead_min)>Number(d.outage_pre_off_min));
    const schedule=sw('Керувати котлом за графіком відключень','outage_control_enabled')
      +(d.outage_control_enabled?num('Вимкнути котел за, хв','outage_pre_off_min')+num('Увімкнути, якщо відключення не сталося, через, хв','outage_resume_min')
        +sw('Прогрів перед відключенням','preheat_enabled')
        +(d.preheat_enabled?num('Перевірити температуру за, хв до відключення','preheat_lead_min',1)+num('Увімкнути, якщо нижче цільової на, °C','preheat_delta',0.1,5,0.1)
          +(preheatInvalid?`<div class="field"><label style="color:#ef4444" data-preheat-error="1">${this._ui('Перевірка прогріву має бути раніше, ніж вимкнення котла')}</label></div>`:''):''):'');
    return `<div class="element"><b>${this._ui('Відключення світла та інвертор')}</b>`
      +`<div class="field"><label>${this._ui('Сенсор часу наступного відключення')}</label><ha-entity-picker data-power-picker="outage_entity"></ha-entity-picker></div>`
      +`<div class="field"><label>${this._ui('Сенсор часу увімкнення світла')}</label><ha-entity-picker data-power-picker="power_back_entity"></ha-entity-picker></div>`
      +schedule
      +`<div class="field"><label>${this._ui('Шаблон «живлення від інвертора» (true = інвертор)')}</label><textarea data-power="inverter_template" rows="2" style="width:100%;box-sizing:border-box;background:#0b1216;color:#e2e8f0;border:1px solid #ffffff22;border-radius:8px;padding:6px;font:11px monospace" placeholder="{{ states('sensor.grid_voltage') | float(0) > 230 }}">${esc(d.inverter_template)}</textarea></div>`
      +`<div class="field"><label>${this._ui('Режим живлення')}: <b>${esc(mode)}</b>${a.power_template_error?` — <span style="color:#ef4444">${esc(a.power_template_error)}</span>`:''}</label></div>`
      +`<div class="choices"><button type="button" data-power-save="1"${preheatInvalid?' disabled style="opacity:.4;cursor:not-allowed"':''}>${this._ui(this._powerSaved?'Збережено':'Зберегти')}</button></div></div>`;
  }
  _bgField(){
    const esc=v=>String(v??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;');
    const v=String(this.config.bg_image||''),embedded=v.startsWith('data:');
    const note=this._bgStatus||(embedded?'Вбудоване зображення':'');
    return `<div class="field"><label>${this._ui('Власне зображення фону')}</label><input id="bg_image" type="text" placeholder="/local/bg.jpg, /api/image/serve/…, https://…" value="${embedded?'':esc(v)}"><div class="choices"><button type="button" data-bg-upload>${this._ui('Завантажити файл')}</button><button type="button" data-bg-clear>${this._ui('Стандартний фон')}</button></div><input type="file" accept="image/*" data-bg-file hidden>${note?`<label data-bg-status>${this._ui(note)}</label>`:''}</div>`;
  }
  async _uploadBackground(file){
    if(!file)return;
    if(!/^image\//.test(file.type||'')){this._bgStatus='Оберіть файл зображення';this.render();return;}
    this._bgStatus='Завантаження…';this.render();
    try{
      const body=new FormData();body.append('file',file);
      const res=await this._hass.fetchWithAuth('/api/image/upload',{method:'POST',body});
      if(!res.ok)throw new Error('HTTP '+res.status);
      const data=await res.json();
      if(!data||!data.id)throw new Error('no id');
      this._bgStatus='Зображення збережено в Home Assistant';
      this._set('bg_image','/api/image/serve/'+data.id+'/original');
    }catch(error){
      try{const url=await SH_IMAGE_TO_DATA_URL(file);this._bgStatus='Вбудоване зображення';this._set('bg_image',url)}
      catch(fallbackError){this._bgStatus='Не вдалося завантажити зображення'}
    }
    this.render();
  }
  _section(id,icon,title,body,disabled=false){const isOpen=!disabled&&Boolean(this._open[id]);return `<section class="accordion ${isOpen?'open':''} ${disabled?'disabled':''}"><button class="section-head" data-section="${id}" ${disabled?'disabled style="opacity:0.4;cursor:not-allowed;"':''}><span class="section-icon">${icon}</span><span class="section-title">${this._ui(title)}${disabled?` (${this._ui('неактивно')})`:''}</span><span class="section-arrow">${disabled?'—':(isOpen?'▲':'▼')}</span></button>${isOpen?`<div class="section-body">${body}</div>`:''}</section>`}
  render(){
    if(!this.shadowRoot)this.attachShadow({mode:'open'});
    if(!this._hass||!this.config)return;
    if(!this._open)this._open=this._restoreOpen();
    const c=this.config,lang=this._language();
    const editorStoredTheme=SH_READ_STORE(SH_THEME_KEY);
    const editorTheme=editorStoredTheme==='dark'||editorStoredTheme==='light'?editorStoredTheme:(this.config.theme||'light');
    const stateObj=this._hass?.states?.[this.config?.entity], a=stateObj?.attributes||{};
    const general=`<div class="field"><label>${this._ui('Ентіті пристрою')}</label><ha-entity-picker id="entity"></ha-entity-picker></div><div class="field"><label>${this._ui('Тема картки')}</label><div class="choices"><button type="button" data-theme-choice="light" class="${editorTheme==='light'?'active':''}">${this._ui('Світла')}</button><button type="button" data-theme-choice="dark" class="${editorTheme==='dark'?'active':''}">${this._ui('Темна')}</button></div></div>${(()=>{const l=String(c.layout||'auto');return `<div class="field"><label>${this._ui('Розкладка картки')}</label><div class="choices"><button type="button" data-layout-choice="auto" class="${l!=='mobile'&&l!=='wide'?'active':''}">${this._ui('Авто')}</button><button type="button" data-layout-choice="mobile" class="${l==='mobile'?'active':''}">${this._ui('Телефон')}</button><button type="button" data-layout-choice="wide" class="${l==='wide'?'active':''}">${this._ui('Широка')}</button></div></div>`;})()}${this._ctrl('Затримка відправки −/+ у Home Assistant','send_delay',{min:0,max:3000,step:100,unit:' мс',fallback:800})}`;
    const layout=this._block('Прозорість',this._ctrl('Прозорість усіх блоків','blocks_opacity',{min:0,max:100,step:1,unit:'%',fallback:1})+this._ctrl('Прозорість панелі','panel_opacity',{min:0,max:100,step:1,unit:'%',fallback:1}))+this._block('Телефон (вузький екран): коло',this._ctrl('Відступ над колом','m_dial_top',{min:-200,max:120,step:1,unit:'px'})+this._ctrl('Відступ під колом','m_dial_bottom',{min:-200,max:120,step:1,unit:'px'})+`<div class="field"><p style="color:#8898a8;font-size:11px;margin:0">${this._ui('Від’ємні значення підтягують коло під верхні блоки, а нижні блоки — на коло. Коло завжди лежить шаром під блоками.')}</p></div>`)+this._block('Загальна розкладка',this._ctrl('Пропорція картки (Шир/Вис)','screen_aspect_ratio',{min:1.2,max:2.5,step:.05,unit:''})+this._ctrl('Заокруглення картки','card_radius',{min:0,max:100,step:1,unit:'px'})+this._ctrl('Вертикальний зсув вмісту','row_offset_y',{min:-100,max:140,step:.5,unit:'%'})+this._ctrl('Ширина внутрішньої рамки','frame_width',{min:0,max:8,step:.1,unit:''}));
    const lbInner=(k,texts=true)=>this._ctrl('Висота блоку (частка колонки)','lb_'+k+'_h',{min:20,max:400,step:1,unit:''})+(texts?this._block('Розмір текстів',this._textSizes('lb_'+k)):'')+this._block('Вміст блоку',this._place('lb_'+k));
    const left=this._block('Колонка ліворуч (5 блоків)',this._placeXY('left')+this._ctrl('Ширина колонки','lb_width',{min:10,max:48,step:.1,unit:'%'})+this._ctrl('Висота колонки','lb_height',{min:20,max:100,step:.1,unit:'%'})+this._ctrl('Відступ від кола','lb_gap',{min:0,max:8,step:.1,unit:'%'})+this._ctrl('Проміжок між блоками','lb_spacing',{min:0,max:8,step:.05,unit:'%'})+this._ctrl('Заокруглення кутів','lb_radius',{min:0,max:6,step:.1,unit:'%'}))
      +this._block('1 · HEAT',this._toggle('Показувати блок HEAT','heat_visible')+lbInner('heat'))
      +this._block('2 · Температура на вулиці',this._toggle('Показувати температуру на вулиці','outdoor_visible')+lbInner('outdoor'))
      +this._block('3 · Вітер',this._toggle('Показувати вітер','wind_visible')+lbInner('wind'))
      +this._block('4 · Опади',this._toggle('Показувати опади','rain_visible')+lbInner('rain'))
      +this._block('5 · Вимкнення, розігрів, тема',this._toggle('Показувати блок іконок','status_visible')+lbInner('status',false)+(stateObj?this._block('Вимкнення світла, розігрів',this._powerBlock(a)):''));
    const center=this._block('Центральне коло',this._place('climate'))
      +this._block('Блок увімкнення / вимкнення світла',this._toggle('Показувати блок світла','power_visible')+this._place('power'))
      +this._block('Поточна температура',this._place('room')+this._toggle('Десяткова частина температури','room_dec_visible')+this._ctrl('Розмір десяткової частини','room_decimal_size',{min:.25,max:2.5,step:.05,unit:''})+this._toggle('Одиниця температури','room_unit_visible')+this._ctrl('Розмір знаку температури','room_unit_size',{min:.25,max:2.5,step:.05,unit:''})+this._ctrl('Відстань між цифрами','room_letter_spacing',{min:-12,max:8,step:.5,unit:'px'}))
      +this._block('Цільова температура',this._place('target')+this._toggle('Десяткова частина температури','target_dec_visible')+this._ctrl('Розмір десяткової частини','target_decimal_size',{min:.25,max:2.5,step:.05,unit:''})+this._toggle('Одиниця температури','target_unit_visible')+this._ctrl('Розмір знаку температури','target_unit_size',{min:.25,max:2.5,step:.05,unit:''})+this._ctrl('Відстань між цифрами','target_letter_spacing',{min:-12,max:8,step:.5,unit:'px'})+this._ctrl('Відстань до знаку','target_unit_gap',{min:0,max:40,step:1,unit:'px'}))
      +this._block('Кнопки −/+',this._place('adjust')+this._ctrl('Відстань між кнопками','adjust_gap',{min:18,max:180,step:1,unit:'px'})+this._ctrl('Діаметр кнопок','adjust_button_size',{min:48,max:86,step:1,unit:'px'})+this._ctrl('Розмір іконок кнопок','adjust_icon_size',{min:12,max:100,step:1,unit:'px'}));
    let connection = '';
    const hasContact1 = Boolean(a.switch_1 || this.config?.switch_1);
    const hasContact2 = Boolean(a.switch_2 || this.config?.switch_2);
    if (!hasContact1 && !hasContact2) {
      connection = `<div class="field"><p style="color:#8898a8;font-size:11px;margin:0;">${this._ui('Жоден контакт не підключено в налаштуваннях пристрою Smart Heating.')}</p></div>`;
    } else {
      if (hasContact1) {
        const s1Val = this.config.shutdown_contact_1 || a.shutdown_contact_1 || 'turn_off';
        connection += `<div class="element"><b>${this._ui('Контакт 1 (Термостат) при вимкненні HA')}</b>` + `<div class="choices"><button type="button" data-shutdown-1="turn_off" class="${s1Val==='turn_off'?'active':''}">${this._ui('Вимкнути')}</button><button type="button" data-shutdown-1="keep" class="${s1Val==='keep'?'active':''}">${this._ui('Залишити як є')}</button></div></div>`;
      }
      if (hasContact2) {
        const s2Val = this.config.shutdown_contact_2 || a.shutdown_contact_2 || 'keep';
        connection += `<div class="element"><b>${this._ui('Контакт 2 (Програматор) при вимкненні HA')}</b>` + `<div class="choices"><button type="button" data-shutdown-2="turn_off" class="${s2Val==='turn_off'?'active':''}">${this._ui('Вимкнути')}</button><button type="button" data-shutdown-2="keep" class="${s2Val==='keep'?'active':''}">${this._ui('Залишити як є')}</button></div></div>`;
      }
    }
    const rbInner=(k,pre,texts=true)=>this._ctrl('Висота блоку (частка колонки)','rb_'+k+'_h',{min:20,max:400,step:1,unit:''})+(texts?this._block('Розмір текстів',this._textSizes('rb_'+k)):'')+this._block('Вміст блоку',this._place(pre||'rb_'+k));
    const right=this._block('Колонка праворуч (4 блоки)',this._placeXY('right')+this._ctrl('Ширина колонки','rb_width',{min:10,max:48,step:.1,unit:'%'})+this._ctrl('Висота колонки','rb_height',{min:20,max:100,step:.1,unit:'%'})+this._ctrl('Відступ від кола','rb_gap',{min:0,max:8,step:.1,unit:'%'})+this._ctrl('Проміжок між блоками','rb_spacing',{min:0,max:8,step:.05,unit:'%'})+this._ctrl('Заокруглення кутів','rb_radius',{min:0,max:6,step:.1,unit:'%'}))
      +this._block('1 · Час, дата, сигнал',this._toggle('Показувати блок часу','clock_visible')+this._toggle('Показувати дату','rb_date_visible')+this._toggle('Показувати сигнал','rb_signal_visible')+rbInner('clock'))
      +this._block('2 · Вологість в кімнаті',this._toggle('Показувати вологість','humidity_visible')+rbInner('humidity','humidity'))
      +this._block('3 · Схема підключення',this._toggle('Показувати схему підключення','scheme_visible')+rbInner('scheme','scheme')+connection)
      +this._block('4 · Додатковий блок (поки порожній)',this._toggle('Показувати додатковий блок','extra_visible')+rbInner('extra',null,false));
    const panel=this._block('Нижня панель',this._place('panel')+this._ctrl('Розмір кнопок','panel_button_size',{min:.5,max:2,step:.05,unit:'',fallback:1})+this._ctrl('Висота панелі','panel_h',{min:-20,max:40,step:1,unit:'%'})+this._ctrl('Відстань між кнопками','panel_btn_gap',{min:0,max:30,step:.1,unit:'%'})+this._ctrl('Заокруглення кутів','panel_radius',{min:0,max:10,step:.1,unit:'%'}));
    const background=this._bgField()+this._ctrl('Розмитість фону','bg_blur',{min:0,max:40,step:1,unit:'px'})+this._ctrl('Затемнення фону','bg_dim',{min:0,max:80,step:1,unit:'%'});
    const flameStyle=c.flame_style==='gas'?'gas':'fire';const appearance=this._toggle('Ефекти кола поверх дизайну (шкала)','dial_effects')+this._toggle('Анімований фон центрального кола','dial_fx')+this._toggle('Анімація полум’я, коли замкнутий контакт 1','effect_enabled')+`<div class="field"><label>${this._ui('Вигляд полум’я')}</label><div class="choices"><button type="button" data-flame-style="fire" class="${flameStyle==='fire'?'active':''}">${this._ui('Живий вогонь')}</button><button type="button" data-flame-style="gas" class="${flameStyle==='gas'?'active':''}">${this._ui('Газовий пальник')}</button></div></div>`+this._ctrl('Прозорість полум’я','effect_opacity',{min:.1,max:1,step:.05,unit:''})+this._element('Анімоване полум’я','effect');
    this.shadowRoot.innerHTML=`<style>:host{display:block;width:100%;max-width:100%;color:var(--primary-text-color);font-family:Arial,sans-serif}.editor{box-sizing:border-box;width:100%;padding:10px;border:1px solid var(--divider-color);border-radius:14px;background:linear-gradient(145deg,#18242a,#0b1216);box-shadow:0 8px 24px #0002}.editor-title{padding:7px 10px 12px;color:#ffae42;font-size:14px;font-weight:700;letter-spacing:1px}.editor-title small{display:block;margin-top:3px;color:#7e8b98;font-size:10px;font-weight:400;letter-spacing:.5px}.accordion{margin:7px 0;border:1px solid #ffffff18;border-radius:10px;overflow:hidden;background:#ffffff05}.accordion.open{border-color:#ff941855}.section-head{display:flex;width:100%;align-items:center;gap:10px;padding:13px 12px;border:0;background:linear-gradient(90deg,#152127,#0d1519);color:#cbd5df;text-align:left;cursor:pointer}.section-icon{width:22px;color:#ffae42;font-size:17px;text-align:center}.section-title{flex:1;font-size:12px;font-weight:700}.section-arrow{color:#ffae42;font-size:10px}.section-body{display:flex;flex-direction:column;gap:12px;padding:13px;background:#071014}.element{padding:10px;border:1px solid #ffffff14;border-radius:8px;background:#ffffff05}.element>b{display:block;margin-bottom:8px;color:#ffae42;font-size:11px}.element .element{margin-top:8px;background:#ffffff08}.field{display:grid;gap:5px}.field label{color:#b8c3cf;font-size:11px}input{box-sizing:border-box;width:100%;padding:8px;border:1px solid #ffffff22;border-radius:7px;background:#050b0e;color:#e6edf4;font:inherit;font-size:12px}.control-row{display:grid;gap:4px;margin:7px 0;color:#aebac6;font-size:10px}.control-line{display:grid;grid-template-columns:27px minmax(0,1fr) 27px 64px 25px;gap:5px;align-items:center}.control-line button{height:25px;border:1px solid #ff941866;border-radius:6px;background:#ff941812;color:#ffae42;font-size:17px;cursor:pointer}.control-line input{padding:0;accent-color:#ff9418}.control-line strong{color:#ffae42;text-align:right;font-size:10px}.control-line .reset-control{width:25px;padding:0;border-color:#ffffff22;color:#9aa8b5;font-size:14px}.control-line .reset-control:hover{border-color:#ff9418;color:#ffae42}.choices{display:flex;gap:6px;flex-wrap:wrap}.choices button{flex:1;min-width:90px;padding:9px 7px;border:1px solid #ffffff20;border-radius:7px;background:#ffffff08;color:#b9c4d0;font-size:11px;cursor:pointer}.choices button.active{border-color:#ff9418;color:#ffae42;background:#ff941815}.switch-row{display:flex;align-items:center;justify-content:space-between;gap:10px}.switch-row .toggle{margin-left:auto}.label-below{margin:4px 0 12px}.label-below .toggle{justify-self:start}.label-below label{color:#8898a8;font-size:10px}.toggle{display:inline-flex;align-items:center;gap:7px;border:1px solid #ffffff22;border-radius:999px;padding:4px 9px 4px 4px;background:#ffffff08;color:#9aa8b5;cursor:pointer;font-size:10px}.toggle span{width:20px;height:20px;border-radius:50%;background:#65727c;box-shadow:inset 0 1px #fff4}.toggle.on{border-color:#ff9418;color:#ffae42}.toggle.on span{background:#ff9418;box-shadow:0 0 8px #ff9418}ha-entity-picker{display:block;min-height:40px}@media(max-width:480px){.editor{padding:6px}.section-body{padding:10px}.control-line{grid-template-columns:24px minmax(0,1fr) 24px 42px 25px}.choices button{min-width:75px;font-size:10px}}
</style><div class="editor"><div class="editor-title">SMART HEATING — ${this._ui('Налаштування блоків')}<small>v${SH_VERSION}</small></div>${this._section('general','◉','ОСНОВНЕ',general)}${this._section('background','▨','ФОН',background)}${this._section('layout','▤','ЗАГАЛЬНА РОЗКЛАДКА',layout)}${this._section('left','◁','ЛІВИЙ БЛОК',left)}${this._section('center','◉','ЦЕНТРАЛЬНА ЧАСТИНА',center)}${this._section('right','▷','ПРАВИЙ БЛОК',right)}${this._section('panel','▣','ПАНЕЛЬ',panel)}${this._section('appearance','✦','ЗОВНІШНІЙ ВИГЛЯД',appearance)}</div>`;
    this._bind();
  }
  _bind(){
    const root=this.shadowRoot;
    const picker=root.getElementById('entity');
    if(picker){picker.hass=this._hass;picker.value=this.config.entity||'';picker.includeDomains=['climate'];picker.addEventListener('value-changed',e=>this._set('entity',e.detail.value))}
    root.querySelectorAll('[data-theme-choice]').forEach(b=>b.addEventListener('click',()=>this._set('theme',b.dataset.themeChoice)));root.querySelectorAll('[data-layout-choice]').forEach(b=>b.addEventListener('click',()=>this._set('layout',b.dataset.layoutChoice)));root.querySelectorAll('[data-flame-style]').forEach(b=>b.addEventListener('click',()=>this._set('flame_style',b.dataset.flameStyle)));
    root.querySelectorAll('[data-section]').forEach(b=>b.onclick=()=>this._toggleSection(b.dataset.section));
    root.querySelectorAll('[data-bg-upload]').forEach(b=>b.onclick=()=>root.querySelector('[data-bg-file]')?.click());
    root.querySelectorAll('[data-bg-file]').forEach(el=>el.addEventListener('change',()=>this._uploadBackground(el.files&&el.files[0])));
    root.querySelectorAll('[data-bg-clear]').forEach(b=>b.onclick=()=>{this._bgStatus='';this._set('bg_image','');this.render()});
    root.querySelectorAll('input:not([type=range]):not([data-power]):not([type=file])').forEach(el=>el.addEventListener('change',()=>this._set(el.id,el.value)));
    root.querySelectorAll('[data-power-picker]').forEach(p=>{const key=p.dataset.powerPicker;p.hass=this._hass;p.value=this._powerDraft?.[key]||'';p.includeDomains=['sensor'];p.addEventListener('value-changed',e=>{this._powerDraft[key]=e.detail.value||'';this._powerSaved=false})});
    root.querySelectorAll('[data-power]').forEach(el=>el.addEventListener('input',()=>{this._powerDraft[el.dataset.power]=el.value;this._powerSaved=false}));
    root.querySelectorAll('input[data-power]').forEach(el=>el.addEventListener('change',()=>{if(['outage_pre_off_min','preheat_lead_min'].includes(el.dataset.power))this.render()}));
    root.querySelectorAll('[data-power-toggle]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.powerToggle;this._powerDraft[k]=!this._powerDraft[k];this._powerSaved=false;this.render()}));
    root.querySelectorAll('[data-power-save]').forEach(b=>b.addEventListener('click',()=>{if(!this.config.entity||!this._powerDraft||b.disabled)return;const d=this._powerDraft;
      if(d.outage_control_enabled&&d.preheat_enabled&&!(Number(d.preheat_lead_min)>Number(d.outage_pre_off_min))){this.render();return;}
      this._hass.callService('smart_heating','set_power_outage',{entity_id:this.config.entity,outage_entity:d.outage_entity||'',power_back_entity:d.power_back_entity||'',outage_pre_off_min:Number(d.outage_pre_off_min)||0,outage_resume_min:Number(d.outage_resume_min)||0,inverter_template:d.inverter_template||'',outage_control_enabled:Boolean(d.outage_control_enabled),preheat_enabled:Boolean(d.preheat_enabled),preheat_lead_min:Number(d.preheat_lead_min)||20,preheat_delta:Number(d.preheat_delta)||0.1}).then(()=>{this._powerSaved=true;b.textContent=this._ui('Збережено')});}));
    root.querySelectorAll('input[type=range]').forEach(el=>{
      const commit=lazy=>{const min=Number(el.min),max=Number(el.max),step=Number(el.step)||1,raw=Number(el.value);let value=Number.isFinite(raw)?Math.max(min,Math.min(max,raw)):min;value=Number((Math.round((value-min)/step)*step+min).toFixed(6));el.value=String(value);const scale=Number(el.dataset.scale)||1,invert=Number(el.dataset.invert)===1;const span=Number(el.dataset.span)||1,storedValue=Number((invert?span*(1-value/scale):value/scale).toFixed(6));if(lazy)this._setLazy(el.id,storedValue);else this._set(el.id,storedValue,true);this._update(el)};
      el.addEventListener('pointerdown',event=>{this._dragging=true;el.setPointerCapture?.(event.pointerId)});
      ['pointerup','pointercancel','lostpointercapture'].forEach(type=>el.addEventListener(type,()=>{if(!this._dragging)return;this._dragging=false;commit(false)}));
      el.addEventListener('input',()=>commit(true));
      el.addEventListener('change',()=>commit(false));
    });
    root.querySelectorAll('[data-reset]').forEach(b=>b.onclick=()=>{const el=root.getElementById(b.dataset.reset);if(!el)return;el.value=el.dataset.default??el.defaultValue;el.dispatchEvent(new Event('change',{bubbles:true}))});
    root.querySelectorAll('[data-step]').forEach(b=>b.onclick=()=>{const el=root.getElementById(b.dataset.step);if(!el)return;const min=Number(el.min),max=Number(el.max),delta=Number(b.dataset.delta)||0,raw=Number(el.value);const current=Number.isFinite(raw)?raw:min;el.value=String(Number(Math.max(min,Math.min(max,current+delta)).toFixed(6)));el.dispatchEvent(new Event('change',{bubbles:true}))});
    root.querySelectorAll('[data-visibility-toggle]').forEach(b=>b.addEventListener('click',()=>this._set(b.dataset.visibilityToggle,!((this.config[b.dataset.visibilityToggle]??(SH_DEFAULTS[b.dataset.visibilityToggle]===false?false:undefined))!==false))));
    root.querySelectorAll('[data-shutdown-1]').forEach(b=>b.addEventListener('click',()=>{const val=b.getAttribute('data-shutdown-1');if(!val)return;this._set('shutdown_contact_1',val);root.querySelectorAll('[data-shutdown-1]').forEach(x=>x.classList.toggle('active',x.getAttribute('data-shutdown-1')===val));if(this.config.entity){this._hass.callService('smart_heating','set_contact_shutdown',{entity_id:this.config.entity,contact:1,action:val});}}));
    root.querySelectorAll('[data-shutdown-2]').forEach(b=>b.addEventListener('click',()=>{const val=b.getAttribute('data-shutdown-2');if(!val)return;this._set('shutdown_contact_2',val);root.querySelectorAll('[data-shutdown-2]').forEach(x=>x.classList.toggle('active',x.getAttribute('data-shutdown-2')===val));if(this.config.entity){this._hass.callService('smart_heating','set_contact_shutdown',{entity_id:this.config.entity,contact:2,action:val});}}));
  }
  /* Live-update the numeric readout while dragging, without re-rendering the whole editor. */
  _update(el){const out=this.shadowRoot.getElementById(el.id+'-value');if(out)out.textContent=Number(el.value).toFixed(Number(el.dataset.digits)||0)+(el.dataset.unit||'')}
}
if(!customElements.get('smart-heating-card-beta-editor'))customElements.define('smart-heating-card-beta-editor',SmartHeatingCardEditor);
window.customCards=window.customCards||[];
if(!window.customCards.some(card=>card.type==='smart-heating-card-beta'))window.customCards.push({type:'smart-heating-card-beta',name:'Smart Heating Card Beta',description:'Reference-matched 3D gas boiler dashboard',preview:true,documentationURL:'https://github.com/kdinya/ha-smart-heating-card-beta',configElement:'smart-heating-card-beta-editor'});
console.info(`%c SMART-HEATING-CARD %c ${SH_VERSION} `,'color:#0b1216;background:#ff9418;font-weight:700','color:#ff9418;background:#0b1216');
